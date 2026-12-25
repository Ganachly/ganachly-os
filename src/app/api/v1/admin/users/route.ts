import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAdminKeyStatus } from "@/lib/env";
import { recordAuditLog } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";
import { AppError, toSafeClientError } from "@/lib/errors";
import { createUserSchema } from "@/modules/settings";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  try {
    const ctx = await requirePermission("users.manage");
    const rl = checkRateLimit(`admin_users:${ctx.userId}`, {
      limit: 15,
      windowMs: 5 * 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many user provisioning requests. Please retry shortly.",
            requestId,
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rl.retryAfterSeconds),
            "x-request-id": requestId,
          },
        }
      );
    }
    const rawBody = await request.json().catch(() => null);
    const parsed = createUserSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Please check the staff account details.",
            details: parsed.error.flatten().fieldErrors,
            requestId,
          },
        },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const locationId = parsed.data.locationId || ctx.defaultLocationId;
    const supabase = await createServerSupabaseClient();

    // Always create/upsert the pre-authorized invitation record first
    const { data: invite, error: inviteErr } = await supabase
      .from("invitations")
      .insert({
        business_id: ctx.businessId,
        email,
        full_name: parsed.data.fullName,
        role_id: parsed.data.roleId,
        location_id: locationId,
        status: "pending",
        invited_by: ctx.userId,
      })
      .select("id, email, status")
      .single();

    if (inviteErr || !invite) {
      return NextResponse.json(
        {
          error: {
            code: "CONFLICT",
            message:
              "A pending invitation already exists for this email, or the role is invalid.",
            requestId,
          },
        },
        { status: 409, headers: { "x-request-id": requestId } }
      );
    }

    if (parsed.data.mode === "invite_only") {
      await recordAuditLog({
        businessId: ctx.businessId,
        actorUserId: ctx.userId,
        actorEmail: ctx.email,
        module: "users",
        action: "invitation_created",
        entityType: "invitation",
        entityId: invite.id,
        severity: "info",
        requestId,
        afterData: { email, role_id: parsed.data.roleId },
      });

      return NextResponse.json(
        {
          ok: true,
          data: { mode: "invite_only", invitationId: invite.id, email },
          requestId,
        },
        { status: 201, headers: { "x-request-id": requestId } }
      );
    }

    const keyStatus = getAdminKeyStatus();
    if (keyStatus !== "valid") {
      return NextResponse.json(
        {
          ok: true,
          data: {
            mode: "invite_saved_admin_key_pending",
            invitationId: invite.id,
            email,
            notice:
              keyStatus === "invalid_publishable_key"
                ? "Invitation saved. Replace SUPABASE_SERVICE_ROLE_KEY in .env.local with a Supabase Secret key (sb_secret_...) to provision auth users directly."
                : "Invitation saved. Set SUPABASE_SERVICE_ROLE_KEY in .env.local to provision auth users directly.",
          },
          requestId,
        },
        { status: 201, headers: { "x-request-id": requestId } }
      );
    }

    if (!parsed.data.temporaryPassword) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Provide a temporary password (min 10 characters) for direct creation.",
            requestId,
          },
        },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const admin = createAdminSupabaseClient();
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password: parsed.data.temporaryPassword,
      email_confirm: true,
      user_metadata: { full_name: parsed.data.fullName },
    });

    if (createErr || !created.user) {
      return NextResponse.json(
        {
          error: {
            code: "CONFLICT",
            message: createErr?.message ?? "Could not create auth user.",
            requestId,
          },
        },
        { status: 409, headers: { "x-request-id": requestId } }
      );
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "users",
      action: "user_created",
      entityType: "profile",
      entityId: created.user.id,
      severity: "warning",
      requestId,
      afterData: { email, role_id: parsed.data.roleId },
    });

    return NextResponse.json(
      {
        ok: true,
        data: { mode: "created", userId: created.user.id, email },
        requestId,
      },
      { status: 201, headers: { "x-request-id": requestId } }
    );
  } catch (err) {
    const status = err instanceof AppError ? err.statusCode : 500;
    return NextResponse.json(
      { error: toSafeClientError(err, requestId) },
      { status, headers: { "x-request-id": requestId } }
    );
  }
}

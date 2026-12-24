"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { recordAuditLog } from "@/lib/audit";
import { getPublicEnv } from "@/lib/env";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import { sanitizeRedirectPath } from "@/lib/auth/rbac";
import { getCurrentUserContext } from "@/lib/auth/session";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type ResetPasswordInput,
} from "./schemas";

export async function signInAction(
  input: LoginInput
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Please enter a valid email and password.",
        details: parsed.error.flatten().fieldErrors,
      },
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Invalid email or password.",
        },
      };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, business_id, email, is_active")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!profile) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: {
          code: "FORBIDDEN",
          message:
            "This account has not been invited to Ganachly OS. Contact the Owner.",
        },
      };
    }

    if (!profile.is_active) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: {
          code: "FORBIDDEN",
          message: "Your account has been deactivated. Contact the Owner.",
        },
      };
    }

    await supabase
      .from("profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", profile.id);

    await recordAuditLog({
      businessId: profile.business_id,
      actorUserId: profile.id,
      actorEmail: profile.email,
      module: "auth",
      action: "login_success",
      entityType: "profile",
      entityId: profile.id,
      severity: "info",
    });

    return {
      ok: true,
      data: {
        redirectTo: sanitizeRedirectPath(parsed.data.next, "/dashboard"),
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: toSafeClientError(err),
    };
  }
}

export async function signOutAction(): Promise<void> {
  try {
    const ctx = await getCurrentUserContext();
    const supabase = await createServerSupabaseClient();
    if (ctx) {
      await recordAuditLog({
        businessId: ctx.businessId,
        actorUserId: ctx.userId,
        actorEmail: ctx.email,
        module: "auth",
        action: "logout",
        entityType: "profile",
        entityId: ctx.userId,
        severity: "info",
      });
    }
    await supabase.auth.signOut();
  } finally {
    redirect("/login");
  }
}

export async function requestPasswordResetAction(
  input: ForgotPasswordInput
): Promise<ActionResult<{ message: string }>> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Please enter a valid email address.",
        details: parsed.error.flatten().fieldErrors,
      },
    };
  }

  try {
    const env = getPublicEnv();
    const supabase = await createServerSupabaseClient();
    await supabase.auth.resetPasswordForEmail(parsed.data.email.toLowerCase(), {
      redirectTo: `${env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/reset-password`,
    });
  } catch {
    // Intentionally return a constant response to prevent account enumeration.
  }

  return {
    ok: true,
    data: {
      message:
        "If an authorised account matches that email, a password reset link has been sent.",
    },
  };
}

export async function updatePasswordAction(
  input: ResetPasswordInput
): Promise<ActionResult<{ message: string }>> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Please check password requirements.",
        details: parsed.error.flatten().fieldErrors,
      },
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user) {
      return {
        ok: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Your reset session has expired. Please sign in or request a new link.",
        },
      };
    }

    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (error) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: error.message || "Could not update password.",
        },
      };
    }

    const ctx = await getCurrentUserContext();
    if (ctx) {
      await recordAuditLog({
        businessId: ctx.businessId,
        actorUserId: ctx.userId,
        actorEmail: ctx.email,
        module: "auth",
        action: "password_updated",
        entityType: "profile",
        entityId: ctx.userId,
        severity: "warning",
      });
    }

    return {
      ok: true,
      data: { message: "Password updated successfully." },
    };
  } catch (err) {
    return {
      ok: false,
      error: toSafeClientError(err),
    };
  }
}

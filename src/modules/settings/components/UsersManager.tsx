"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, Power, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  toggleUserActiveAction,
  updateUserRolesAction,
} from "../actions";
import type { InvitationRow, StaffMemberRow } from "../types";
import type { AdminKeyStatus } from "@/lib/env";

interface UsersManagerProps {
  currentUserId: string;
  canManage: boolean;
  adminKeyStatus: AdminKeyStatus;
  staff: StaffMemberRow[];
  invitations: InvitationRow[];
  roles: { id: string; code: string; name: string }[];
  locations: { id: string; code: string; name: string }[];
}

export function UsersManager({
  currentUserId,
  canManage,
  adminKeyStatus,
  staff,
  invitations,
  roles,
  locations,
}: UsersManagerProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    email: "",
    fullName: "",
    roleId: roles.find((r) => r.code !== "owner")?.id ?? roles[0]?.id ?? "",
    locationId: locations[0]?.id ?? "",
    mode: adminKeyStatus === "valid" ? "create_now" : "invite_only",
    temporaryPassword: "",
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: { notice?: string; mode?: string };
        error?: { message?: string };
      };
      if (!res.ok) {
        toast.error(json.error?.message ?? "Failed to add user.");
        return;
      }
      toast.success(
        json.data?.notice ??
          (json.data?.mode === "invite_only"
            ? "Invitation saved."
            : "Staff account created.")
      );
      setDialogOpen(false);
      setFormState((prev) => ({
        ...prev,
        email: "",
        fullName: "",
        temporaryPassword: "",
      }));
      router.refresh();
    } catch {
      toast.error("Network error while creating staff account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (member: StaffMemberRow) => {
    setBusyUserId(member.id);
    try {
      const res = await toggleUserActiveAction({
        userId: member.id,
        isActive: !member.isActive,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        member.isActive
          ? `${member.fullName} deactivated.`
          : `${member.fullName} reactivated.`
      );
      router.refresh();
    } finally {
      setBusyUserId(null);
    }
  };

  const handleChangeRole = async (userId: string, roleId: string) => {
    setBusyUserId(userId);
    try {
      const res = await updateUserRolesAction({ userId, roleIds: [roleId] });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Role updated.");
      router.refresh();
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      {adminKeyStatus !== "valid" ? (
        <Card className="border-amber-200 bg-amber-50/60">
          <CardContent className="p-4 flex items-start gap-3 text-sm text-amber-950">
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">
                {adminKeyStatus === "invalid_publishable_key"
                  ? "SUPABASE_SERVICE_ROLE_KEY currently holds a publishable key"
                  : "SUPABASE_SERVICE_ROLE_KEY is not configured yet"}
              </p>
              <p className="text-xs text-amber-900/90 leading-relaxed">
                Direct account creation requires your Supabase{" "}
                <strong>Secret key (`sb_secret_...`)</strong> or legacy{" "}
                <code>service_role</code> key in <code>.env.local</code>. You can
                still save pre-authorised invitations here; once a user is created
                in Supabase Auth, the trigger automatically binds their profile &amp;
                role.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Staff Accounts ({staff.length})</CardTitle>
            <CardDescription className="mt-1">
              Active and deactivated Ganachly OS team members.
            </CardDescription>
          </div>

          {canManage ? (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <UserPlus className="h-4 w-4" />
                  Add Staff / Invite
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Staff Member</DialogTitle>
                  <DialogDescription>
                    No public signup. Pre-authorise an email with a role or
                    provision immediately.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="staff-name">Full Name</Label>
                    <Input
                      id="staff-name"
                      required
                      value={formState.fullName}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, fullName: e.target.value }))
                      }
                      placeholder="e.g. Priya Sharma"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="staff-email">Email Address</Label>
                    <Input
                      id="staff-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="staff@ganachly.in"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="staff-role">Role</Label>
                      <select
                        id="staff-role"
                        value={formState.roleId}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, roleId: e.target.value }))
                        }
                        className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="staff-loc">Default Location</Label>
                      <select
                        id="staff-loc"
                        value={formState.locationId}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            locationId: e.target.value,
                          }))
                        }
                        className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                      >
                        {locations.map((loc) => (
                          <option key={loc.id} value={loc.id}>
                            {loc.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="staff-mode">Provisioning Mode</Label>
                    <select
                      id="staff-mode"
                      value={formState.mode}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, mode: e.target.value }))
                      }
                      className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                    >
                      <option value="invite_only">
                        Save Pre-Authorised Invitation
                      </option>
                      <option value="create_now" disabled={adminKeyStatus !== "valid"}>
                        Create Auth Account Immediately (requires Secret Key)
                      </option>
                    </select>
                  </div>
                  {formState.mode === "create_now" && adminKeyStatus === "valid" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="staff-pass">Temporary Password (min 10 chars)</Label>
                      <Input
                        id="staff-pass"
                        type="password"
                        required
                        minLength={10}
                        value={formState.temporaryPassword}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            temporaryPassword: e.target.value,
                          }))
                        }
                      />
                    </div>
                  ) : null}
                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" disabled={submitting}>
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : null}
                      Save Staff Entry
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          ) : null}
        </CardHeader>
        <CardContent>
          {staff.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No active profiles found yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-cocoa-muted">
                    <th className="py-2.5 pr-4">Staff Member</th>
                    <th className="py-2.5 pr-4">Role</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Last Login (IST)</th>
                    {canManage ? <th className="py-2.5 text-right">Actions</th> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {staff.map((m) => {
                    const isSelf = m.id === currentUserId;
                    const primaryRoleId = m.roles[0]?.id ?? "";
                    return (
                      <tr key={m.id}>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-foreground">{m.fullName}</p>
                          <p className="text-xs text-muted-foreground">{m.email}</p>
                        </td>
                        <td className="py-3 pr-4">
                          {canManage && !isSelf ? (
                            <select
                              aria-label={`Role for ${m.fullName}`}
                              value={primaryRoleId}
                              disabled={busyUserId === m.id}
                              onChange={(e) =>
                                void handleChangeRole(m.id, e.target.value)
                              }
                              className="h-8 rounded-md border border-input bg-card px-2 text-xs"
                            >
                              {roles.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {m.roles.map((r) => (
                                <Badge key={r.id} variant="caramel">
                                  {r.name}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge variant={m.isActive ? "success" : "destructive"}>
                            {m.isActive ? "Active" : "Deactivated"}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 text-xs text-muted-foreground tabular-nums">
                          {m.lastLoginAt
                            ? new Date(m.lastLoginAt).toLocaleString("en-IN", {
                                timeZone: "Asia/Kolkata",
                              })
                            : "Never"}
                        </td>
                        {canManage ? (
                          <td className="py-3 text-right">
                            <Button
                              type="button"
                              variant={m.isActive ? "outline" : "default"}
                              size="sm"
                              disabled={isSelf || busyUserId === m.id}
                              onClick={() => void handleToggleActive(m)}
                            >
                              <Power className="h-3.5 w-3.5" />
                              {m.isActive ? "Deactivate" : "Reactivate"}
                            </Button>
                          </td>
                        ) : null}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Invitations ({invitations.length})</CardTitle>
          <CardDescription>
            Emails pre-authorised to auto-provision their profile &amp; role when
            added in Supabase Auth.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invitations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invitations yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-cocoa-muted">
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Expires (IST)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {invitations.map((inv) => (
                    <tr key={inv.id}>
                      <td className="py-2.5 pr-4">
                        <p className="font-medium text-foreground">{inv.email}</p>
                        {inv.fullName ? (
                          <p className="text-xs text-muted-foreground">
                            {inv.fullName}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-2.5 pr-4 text-xs">{inv.roleName}</td>
                      <td className="py-2.5 pr-4">
                        <Badge
                          variant={
                            inv.status === "accepted"
                              ? "success"
                              : inv.status === "pending"
                              ? "caramel"
                              : "secondary"
                          }
                        >
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-xs text-muted-foreground tabular-nums">
                        {new Date(inv.expiresAt).toLocaleDateString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

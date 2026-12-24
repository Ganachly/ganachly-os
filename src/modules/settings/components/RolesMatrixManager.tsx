"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Lock } from "lucide-react";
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
  createCustomRoleAction,
  updateRolePermissionsAction,
} from "../actions";
import type {
  PermissionCatalogRow,
  RoleSummaryRow,
} from "../types";

interface RolesMatrixManagerProps {
  canManage: boolean;
  roles: RoleSummaryRow[];
  permissions: PermissionCatalogRow[];
}

export function RolesMatrixManager({
  canManage,
  roles,
  permissions,
}: RolesMatrixManagerProps) {
  const router = useRouter();
  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    roles.find((r) => r.code !== "owner")?.id ?? roles[0]?.id ?? ""
  );
  const selectedRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];
  const [checkedIds, setCheckedIds] = useState<Set<string>>(
    () => new Set(selectedRole?.permissionIds ?? [])
  );
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newRole, setNewRole] = useState({ name: "", code: "", description: "" });

  const grouped = useMemo(() => {
    const map = new Map<string, PermissionCatalogRow[]>();
    for (const perm of permissions) {
      const list = map.get(perm.module) ?? [];
      list.push(perm);
      map.set(perm.module, list);
    }
    return Array.from(map.entries());
  }, [permissions]);

  const selectRole = (role: RoleSummaryRow) => {
    setSelectedRoleId(role.id);
    setCheckedIds(new Set(role.permissionIds));
  };

  const togglePerm = (permId: string) => {
    if (!canManage || selectedRole?.code === "owner") return;
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(permId)) next.delete(permId);
      else next.add(permId);
      return next;
    });
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setSaving(true);
    try {
      const res = await updateRolePermissionsAction({
        roleId: selectedRole.id,
        permissionIds: Array.from(checkedIds),
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Permissions saved for ${selectedRole.name}.`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await createCustomRoleAction(newRole);
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Custom role "${newRole.name}" created.`);
      setNewRole({ name: "", code: "", description: "" });
      router.refresh();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Roles ({roles.length})</CardTitle>
            <CardDescription>9 built-in roles plus custom roles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {roles.map((r) => {
              const active = r.id === selectedRole?.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRole(r)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? "border-caramel bg-cream/70"
                      : "border-border hover:bg-sand-soft/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-chocolate">
                      {r.name}
                    </span>
                    <Badge variant={r.isSystem ? "secondary" : "caramel"} className="text-[10px]">
                      {r.isSystem ? "System" : "Custom"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {r.code} · {r.permissionIds.length} perms
                  </p>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {canManage ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-caramel-dark" />
                Create Custom Role
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateRole} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="role-name">Role Name</Label>
                  <Input
                    id="role-name"
                    required
                    placeholder="e.g. Weekend Barista"
                    value={newRole.name}
                    onChange={(e) =>
                      setNewRole((s) => ({ ...s, name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="role-code">Role Code</Label>
                  <Input
                    id="role-code"
                    required
                    placeholder="e.g. weekend_barista"
                    value={newRole.code}
                    onChange={(e) =>
                      setNewRole((s) => ({
                        ...s,
                        code: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="role-desc">Description</Label>
                  <Input
                    id="role-desc"
                    placeholder="Short responsibility summary"
                    value={newRole.description}
                    onChange={(e) =>
                      setNewRole((s) => ({ ...s, description: e.target.value }))
                    }
                  />
                </div>
                <Button type="submit" size="sm" className="w-full" disabled={creating}>
                  {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Create Role
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              {selectedRole?.name ?? "Select a role"}
              {selectedRole?.code === "owner" ? (
                <Badge variant="caramel">
                  <Lock className="h-3 w-3" />
                  Protected
                </Badge>
              ) : null}
            </CardTitle>
            <CardDescription className="mt-1">
              {selectedRole?.description}
            </CardDescription>
          </div>
          {canManage && selectedRole && selectedRole.code !== "owner" ? (
            <Button size="sm" disabled={saving} onClick={() => void handleSavePermissions()}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          {grouped.map(([moduleName, perms]) => (
            <div
              key={moduleName}
              className="rounded-lg border border-border p-3.5 space-y-2"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-muted">
                {moduleName.replace(/_/g, " ")}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {perms.map((p) => {
                  const checked =
                    selectedRole?.code === "owner" || checkedIds.has(p.id);
                  return (
                    <label
                      key={p.id}
                      className="flex items-start gap-2 rounded-md border border-border/60 bg-cream-soft/30 px-2.5 py-2 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!canManage || selectedRole?.code === "owner"}
                        onChange={() => togglePerm(p.id)}
                        className="mt-0.5 accent-[#4A281C]"
                      />
                      <span className="min-w-0">
                        <span className="font-mono font-medium text-foreground block">
                          {p.code}
                        </span>
                        <span className="text-muted-foreground">{p.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

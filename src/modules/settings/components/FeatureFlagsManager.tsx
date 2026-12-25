"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ToggleLeft, ToggleRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toggleFeatureFlagAction } from "../actions";
import type { FeatureFlagRow } from "../types";

interface Props {
  flags: FeatureFlagRow[];
  canManage: boolean;
}

export function FeatureFlagsManager({ flags, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyKey, setBusyKey] = useState<string | null>(null);

  function handleToggle(flag: FeatureFlagRow) {
    setBusyKey(flag.flagKey);
    startTransition(async () => {
      const res = await toggleFeatureFlagAction({
        flagKey: flag.flagKey,
        isEnabled: !flag.isEnabled,
      });
      setBusyKey(null);
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        `${flag.flagKey} ${res.data.isEnabled ? "enabled" : "disabled"}.`
      );
      router.refresh();
    });
  }

  return (
    <Card className="border-[#4A281C]/15">
      <CardHeader>
        <CardTitle className="text-base text-[#4A281C]">Module Feature Flags</CardTitle>
        <CardDescription>
          Safely enable or disable individual ERP modules for degraded operation or staged rollouts.
          {!canManage ? " (Read-only — requires settings.manage)" : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {flags.length === 0 ? (
          <p className="text-sm text-muted-foreground">No feature flags seeded.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {flags.map((flag) => (
              <div
                key={flag.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-cream-soft/30 p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#4A281C] truncate">
                      {flag.flagKey}
                    </span>
                    <Badge
                      variant={flag.isEnabled ? "success" : "secondary"}
                      className="text-[10px]"
                    >
                      {flag.isEnabled ? "Enabled" : "Disabled"}
                    </Badge>
                  </div>
                  {flag.description ? (
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                      {flag.description}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={flag.isEnabled ? "outline" : "default"}
                  disabled={!canManage || (isPending && busyKey === flag.flagKey)}
                  onClick={() => handleToggle(flag)}
                  aria-label={`Toggle ${flag.flagKey}`}
                  className="shrink-0"
                >
                  {flag.isEnabled ? (
                    <ToggleRight className="h-4 w-4 text-emerald-700" />
                  ) : (
                    <ToggleLeft className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

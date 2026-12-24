"use client";

import { ModuleErrorBoundary } from "@/components/shared/ModuleErrorBoundary";

export default function SettingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ModuleErrorBoundary
      moduleName="Settings"
      error={error}
      reset={reset}
    />
  );
}

"use client";

import { ModuleErrorBoundary } from "@/components/shared/ModuleErrorBoundary";

export default function OrdersError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ModuleErrorBoundary
      moduleName="Orders"
      error={error}
      reset={reset}
    />
  );
}

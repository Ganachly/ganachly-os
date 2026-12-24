"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface ModuleErrorBoundaryProps {
  moduleName: string;
  error: Error & { digest?: string };
  reset: () => void;
}

export function ModuleErrorBoundary({
  moduleName,
  error,
  reset,
}: ModuleErrorBoundaryProps) {
  return (
    <div className="py-10 flex items-center justify-center">
      <Card className="max-w-lg w-full border-red-200 bg-card">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>{moduleName} could not load</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Other Ganachly OS modules remain unaffected.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            An unexpected error occurred while rendering the{" "}
            <span className="font-medium text-foreground">{moduleName}</span>{" "}
            route.
          </p>
          {error.digest ? (
            <p className="text-xs font-mono bg-muted px-2.5 py-1.5 rounded-md">
              Reference ID: {error.digest}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="gap-2">
          <Button type="button" onClick={reset} size="sm">
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">
              <Home className="h-4 w-4" />
              Go to Dashboard
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

interface WidgetErrorBoundaryState {
  hasError: boolean;
}

export class WidgetErrorBoundary extends React.Component<
  { title: string; children: React.ReactNode },
  WidgetErrorBoundaryState
> {
  constructor(props: { title: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WidgetErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2 text-amber-900">
              <AlertTriangle className="h-4 w-4" />
              {this.props.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-amber-900/80">
            This widget could not load. The rest of your dashboard is still available.
          </CardContent>
        </Card>
      );
    }
    return this.props.children;
  }
}

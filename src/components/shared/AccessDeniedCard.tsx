import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AccessDeniedCard({
  permission,
  title = "Access restricted",
  description = "Your current role does not include permission to view this page. Contact the Owner if you need access.",
}: {
  permission?: string;
  title?: string;
  description?: string;
}) {
  return (
    <div className="py-12 flex items-center justify-center">
      <Card className="max-w-md w-full border-amber-200">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>{title}</CardTitle>
              <CardDescription className="mt-1">HTTP 403 · Forbidden</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>{description}</p>
          {permission ? (
            <p className="text-xs font-mono bg-muted px-2.5 py-1.5 rounded-md">
              Required permission: {permission}
            </p>
          ) : null}
        </CardContent>
        <CardFooter>
          <Button asChild size="sm">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

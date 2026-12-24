import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream-soft/50 px-6 py-12 text-center">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ModuleNotFound({
  moduleName,
  backHref,
}: {
  moduleName: string;
  backHref: string;
}) {
  return (
    <div className="py-10 flex items-center justify-center">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-chocolate">
              <FileQuestion className="h-5 w-5" />
            </div>
            <CardTitle>{moduleName} record not found</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          The page or record you requested does not exist in {moduleName}.
        </CardContent>
        <CardFooter>
          <Button asChild size="sm">
            <Link href={backHref}>
              <ArrowLeft className="h-4 w-4" />
              Back to {moduleName}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

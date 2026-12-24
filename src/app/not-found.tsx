import Link from "next/link";
import { Compass, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function GlobalNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-soft p-6">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-chocolate">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Page not found</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">HTTP 404</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          The page you are looking for does not exist in Ganachly OS.
        </CardContent>
        <CardFooter>
          <Button asChild size="sm">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Return to Dashboard
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

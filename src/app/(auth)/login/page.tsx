import Link from "next/link";
import { Lock, ArrowRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function LoginPage() {
  return (
    <Card className="shadow-md">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between">
          <Badge variant="caramel">Authorised Access</Badge>
          <Lock className="h-4 w-4 text-caramel-dark" />
        </div>
        <CardTitle className="text-2xl text-chocolate">Sign in to Ganachly OS</CardTitle>
        <CardDescription>
          No public signup. Staff accounts are provisioned by the Owner.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-caramel/30 bg-cream-soft px-3.5 py-2.5 text-xs text-cocoa-muted leading-relaxed">
          <strong className="text-chocolate">Phase 1 Foundation:</strong> Live
          Supabase authentication, RBAC guards, and owner account bootstrap are
          scheduled for <strong>Phase 2</strong>.
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="owner@ganachly.in" disabled />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs text-caramel-dark hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input id="password" type="password" placeholder="••••••••" disabled />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        <Button asChild className="w-full">
          <Link href="/dashboard">
            Open Phase 1 Workspace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

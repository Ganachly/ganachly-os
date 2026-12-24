import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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

export default function ForgotPasswordPage() {
  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-2xl text-chocolate">Reset your password</CardTitle>
        <CardDescription>
          Password recovery via Supabase Auth activates in Phase 2.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reset-email">Work email</Label>
          <Input
            id="reset-email"
            type="email"
            placeholder="owner@ganachly.in"
            disabled
          />
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <Button asChild variant="outline" size="sm">
          <Link href="/login">
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </Link>
        </Button>
        <Button asChild variant="secondary" size="sm">
          <Link href="/reset-password">Preview Reset Step</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

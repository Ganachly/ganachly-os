"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { updatePasswordAction } from "@/modules/auth";
import { updateSecurityPolicyAction } from "../actions";

interface SecuritySettingsClientProps {
  canManagePolicy: boolean;
  sessionTimeoutMinutes: number;
  requireMfaForAdmins: boolean;
}

interface FactorInfo {
  id: string;
  friendly_name?: string;
  status: string;
}

export function SecuritySettingsClient({
  canManagePolicy,
  sessionTimeoutMinutes,
  requireMfaForAdmins,
}: SecuritySettingsClientProps) {
  const router = useRouter();
  const [policy, setPolicy] = useState({
    sessionTimeoutMinutes,
    requireMfaForAdmins,
  });
  const [savingPolicy, setSavingPolicy] = useState(false);

  const [passwords, setPasswords] = useState({
    password: "",
    confirmPassword: "",
  });
  const [savingPass, setSavingPass] = useState(false);

  const [factors, setFactors] = useState<FactorInfo[]>([]);
  const [enrollData, setEnrollData] = useState<{
    id: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [mfaBusy, setMfaBusy] = useState(false);

  useEffect(() => {
    const loadFactors = async () => {
      try {
        const supabase = createBrowserSupabaseClient();
        const { data } = await supabase.auth.mfa.listFactors();
        setFactors((data?.totp ?? []) as FactorInfo[]);
      } catch {
        // Ignore when browser auth is not yet active in test environments.
      }
    };
    void loadFactors();
  }, []);

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPolicy(true);
    try {
      const res = await updateSecurityPolicyAction(policy);
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Security policy updated.");
      router.refresh();
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      const res = await updatePasswordAction(passwords);
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Password updated.");
      setPasswords({ password: "", confirmPassword: "" });
    } finally {
      setSavingPass(false);
    }
  };

  const handleStartEnroll = async () => {
    setMfaBusy(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Ganachly OS Authenticator",
      });
      if (error || !data) {
        toast.error(error?.message ?? "Could not start MFA enrollment.");
        return;
      }
      setEnrollData({
        id: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
      });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleVerifyEnroll = async () => {
    if (!enrollData || verifyCode.trim().length !== 6) {
      toast.error("Enter the 6-digit code from your authenticator app.");
      return;
    }
    setMfaBusy(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: enrollData.id,
        code: verifyCode.trim(),
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Two-factor authentication (TOTP) enabled.");
      setEnrollData(null);
      setVerifyCode("");
      const { data } = await supabase.auth.mfa.listFactors();
      setFactors((data?.totp ?? []) as FactorInfo[]);
    } finally {
      setMfaBusy(false);
    }
  };

  const handleUnenroll = async (factorId: string) => {
    setMfaBusy(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Authenticator factor removed.");
      setFactors((prev) => prev.filter((f) => f.id !== factorId));
    } finally {
      setMfaBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-caramel-dark" />
            Two-Factor Authentication (TOTP MFA)
          </CardTitle>
          <CardDescription>
            Protect your account with Google Authenticator, Authy, or 1Password.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {factors.length > 0 ? (
            <div className="space-y-2">
              {factors.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {f.friendly_name ?? "Authenticator App"}
                    </p>
                    <Badge variant="success" className="mt-1">
                      {f.status}
                    </Badge>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={mfaBusy}
                    onClick={() => void handleUnenroll(f.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          ) : enrollData ? (
            <div className="space-y-4 rounded-lg border border-border bg-cream-soft/40 p-4">
              <p className="text-sm font-medium text-foreground">
                Scan this QR code with your authenticator app, then enter the
                6-digit verification code.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={enrollData.qrCode}
                alt="TOTP MFA QR Code"
                className="h-44 w-44 rounded-lg border border-border bg-white p-2"
              />
              <p className="text-xs text-muted-foreground">
                Manual key:{" "}
                <span className="font-mono bg-muted px-1.5 py-0.5 rounded">
                  {enrollData.secret}
                </span>
              </p>
              <div className="flex items-center gap-2 max-w-xs">
                <Input
                  placeholder="123456"
                  maxLength={6}
                  value={verifyCode}
                  onChange={(e) =>
                    setVerifyCode(e.target.value.replace(/\D/g, ""))
                  }
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={mfaBusy}
                  onClick={() => void handleVerifyEnroll()}
                >
                  Verify
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="caramel"
              size="sm"
              disabled={mfaBusy}
              onClick={() => void handleStartEnroll()}
            >
              {mfaBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Enable TOTP Authenticator
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Your Password</CardTitle>
          <CardDescription>
            Minimum 10 characters with uppercase, lowercase, and a number.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleChangePassword}>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sec-pass">New Password</Label>
              <Input
                id="sec-pass"
                type="password"
                required
                value={passwords.password}
                onChange={(e) =>
                  setPasswords((s) => ({ ...s, password: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sec-confirm">Confirm Password</Label>
              <Input
                id="sec-confirm"
                type="password"
                required
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords((s) => ({ ...s, confirmPassword: e.target.value }))
                }
              />
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Button type="submit" size="sm" disabled={savingPass}>
              {savingPass ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Update Password
            </Button>
          </CardFooter>
        </form>
      </Card>

      {canManagePolicy ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-caramel-dark" />
              Workspace Security Policy
            </CardTitle>
            <CardDescription>
              Owner-level session and MFA policy settings (audited as critical).
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSavePolicy}>
            <CardContent className="space-y-4">
              <div className="max-w-xs space-y-1.5">
                <Label htmlFor="sec-timeout">Session Timeout (minutes)</Label>
                <Input
                  id="sec-timeout"
                  type="number"
                  min={15}
                  max={10080}
                  value={policy.sessionTimeoutMinutes}
                  onChange={(e) =>
                    setPolicy((s) => ({
                      ...s,
                      sessionTimeoutMinutes: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={policy.requireMfaForAdmins}
                  onChange={(e) =>
                    setPolicy((s) => ({
                      ...s,
                      requireMfaForAdmins: e.target.checked,
                    }))
                  }
                  className="mt-1 accent-[#4A281C]"
                />
                <span>
                  <span className="font-medium block">
                    Require MFA for Owner &amp; Admin accounts
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Recommended once your authenticator app is enrolled above.
                  </span>
                </span>
              </label>
            </CardContent>
            <CardFooter className="justify-end">
              <Button type="submit" size="sm" disabled={savingPolicy}>
                {savingPolicy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Policy
              </Button>
            </CardFooter>
          </form>
        </Card>
      ) : null}
    </div>
  );
}

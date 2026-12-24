import { AppShell } from "@/components/layout/AppShell";
import { requirePageAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requirePageAuth();

  return (
    <AppShell
      user={{
        userId: ctx.userId,
        email: ctx.email,
        fullName: ctx.fullName,
        businessName: ctx.businessName,
        roleLabel: ctx.roleNames[0] ?? "Staff",
        permissions: ctx.permissions,
      }}
    >
      {children}
    </AppShell>
  );
}

import { BUSINESS_DEFAULTS } from "@/config/business";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-cream-soft">
      <div className="hidden lg:flex flex-col justify-between bg-chocolate text-cream p-12">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-chocolate font-bold text-xl">
            G
          </div>
          <div>
            <p className="font-bold text-lg tracking-tight">
              {BUSINESS_DEFAULTS.appName}
            </p>
            <p className="text-xs text-cream/75">{BUSINESS_DEFAULTS.tagline}</p>
          </div>
        </div>
        <div className="space-y-4 max-w-md">
          <h2 className="text-3xl font-bold leading-tight tracking-tight">
            One operating system for every batch, bill, and event stall.
          </h2>
          <p className="text-sm text-cream/80 leading-relaxed">
            Built exclusively for Ganachly (Faridabad, Haryana) with strict
            role-based access, Indian GST working registers, batch-level
            inventory, and double-entry accounting.
          </p>
        </div>
        <p className="text-xs text-cream/60">
          Authorised staff only · Public registration is disabled.
        </p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

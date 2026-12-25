import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  ShiftsClient,
  listEmployeeShifts,
  listEmployees,
} from "@/modules/employees";

export const dynamic = "force-dynamic";

export default async function EmployeeShiftsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "employees.view")) {
    return <AccessDeniedCard permission="employees.view" />;
  }

  const [employees, shifts] = await Promise.all([
    listEmployees(ctx.businessId),
    listEmployeeShifts(ctx.businessId),
  ]);
  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/employees">
            <ArrowLeft className="mr-1 h-4 w-4" /> Employees
          </Link>
        </Button>
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Shifts</h1>
        <p className="text-sm text-[#4A281C]/70">
          Schedule kitchen, counter, and event stall shifts across your team.
        </p>
      </div>
      <ShiftsClient
        employees={employees}
        shifts={shifts}
        defaultDate={todayIST}
        canManage={userHasPermission(ctx, "employees.manage")}
      />
    </div>
  );
}

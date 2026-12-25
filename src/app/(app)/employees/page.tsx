import Link from "next/link";
import { CalendarCheck, Clock, ListChecks, ShieldCheck } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { EmployeesClient, listEmployees } from "@/modules/employees";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "employees.view")) {
    return <AccessDeniedCard permission="employees.view" />;
  }

  const employees = await listEmployees(ctx.businessId);
  const canPayroll = userHasPermission(ctx, "employees.payroll_view");
  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Employees</h1>
          <p className="text-sm text-[#4A281C]/70">
            Staff directory, contacts, attendance, shifts, and assigned tasks. Salary records are strictly isolated.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/employees/attendance">
              <CalendarCheck className="mr-1.5 h-4 w-4" /> Attendance
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/employees/shifts">
              <Clock className="mr-1.5 h-4 w-4" /> Shifts
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/employees/tasks">
              <ListChecks className="mr-1.5 h-4 w-4" /> Tasks
            </Link>
          </Button>
          {canPayroll && (
            <Button asChild size="sm" variant="outline" className="border-[#C58B55] text-[#4A281C]">
              <Link href="/employees/payroll">
                <ShieldCheck className="mr-1.5 h-4 w-4 text-[#C58B55]" /> Payroll
              </Link>
            </Button>
          )}
        </div>
      </div>

      <EmployeesClient
        employees={employees}
        defaultDate={todayIST}
        canManage={userHasPermission(ctx, "employees.manage")}
      />
    </div>
  );
}

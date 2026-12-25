import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  PayrollClient,
  listEmployeeCompensation,
  listEmployees,
  listSalaryRecords,
} from "@/modules/employees";

export const dynamic = "force-dynamic";

export default async function EmployeePayrollPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "employees.payroll_view")) {
    return (
      <AccessDeniedCard
        permission="employees.payroll_view"
        title="Payroll Access Restricted"
        description="Salary structures and payroll records are confidential and strictly gated to Owner / authorized payroll roles."
      />
    );
  }

  const [employees, compensations, salaryRecords] = await Promise.all([
    listEmployees(ctx.businessId),
    listEmployeeCompensation(ctx.businessId),
    listSalaryRecords(ctx.businessId),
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
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">
          Payroll &amp; Compensation
        </h1>
        <p className="text-sm text-[#4A281C]/70">
          Confidential salary structures, monthly drafts, approvals, and payout tracking.
        </p>
      </div>
      <PayrollClient
        employees={employees}
        compensations={compensations}
        salaryRecords={salaryRecords}
        defaultDate={todayIST}
      />
    </div>
  );
}

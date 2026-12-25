import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  AttendanceClient,
  listEmployeeAttendance,
  listEmployees,
} from "@/modules/employees";

export const dynamic = "force-dynamic";

export default async function EmployeeAttendancePage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "employees.view")) {
    return <AccessDeniedCard permission="employees.view" />;
  }

  const [employees, records] = await Promise.all([
    listEmployees(ctx.businessId),
    listEmployeeAttendance(ctx.businessId),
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
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Attendance</h1>
        <p className="text-sm text-[#4A281C]/70">
          Daily attendance log, check-in/out timings, and logged shift hours.
        </p>
      </div>
      <AttendanceClient
        employees={employees}
        records={records}
        defaultDate={todayIST}
        canManage={userHasPermission(ctx, "employees.manage")}
      />
    </div>
  );
}

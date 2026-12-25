import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  EmployeeTasksClient,
  listEmployeeTasks,
  listEmployees,
} from "@/modules/employees";

export const dynamic = "force-dynamic";

export default async function EmployeeTasksPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "employees.view")) {
    return <AccessDeniedCard permission="employees.view" />;
  }

  const [employees, tasks] = await Promise.all([
    listEmployees(ctx.businessId),
    listEmployeeTasks(ctx.businessId),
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
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Staff Tasks</h1>
        <p className="text-sm text-[#4A281C]/70">
          Assign operational checklists, cleaning schedules, and prep responsibilities.
        </p>
      </div>
      <EmployeeTasksClient
        employees={employees}
        tasks={tasks}
        defaultDate={todayIST}
        canManage={userHasPermission(ctx, "employees.manage")}
      />
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { getEmployeeDetail } from "@/modules/employees";

export const dynamic = "force-dynamic";

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "employees.view")) {
    return <AccessDeniedCard permission="employees.view" />;
  }

  const { id } = await params;
  const emp = await getEmployeeDetail(ctx.businessId, id);
  if (!emp) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/employees">
            <ArrowLeft className="mr-1 h-4 w-4" /> Employees
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">{emp.fullName}</h1>
            <Badge className="bg-emerald-100 text-emerald-800">
              {emp.employmentStatus.replace(/_/g, " ")}
            </Badge>
          </div>
          <p className="text-sm text-[#4A281C]/70">
            <span className="font-mono">{emp.employeeCode}</span> · {emp.roleTitle} ·{" "}
            <span className="capitalize">{emp.employmentType.replace(/_/g, " ")}</span>
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-[#4A281C]/65">Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <div>Phone: {emp.phone || "—"}</div>
            <div>Email: {emp.email || "—"}</div>
            <div>Emergency: {emp.emergencyContact || "—"}</div>
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-[#4A281C]/65">Employment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <div>Joined: {emp.joiningDate}</div>
            <div>Attendance Logged: {emp.attendance.length}</div>
            <div>Open Tasks: {emp.tasks.filter((t) => t.status !== "completed").length}</div>
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-[#4A281C]/65">Notes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[#4A281C]/75">
            {emp.notes || "No operational notes recorded."}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[#4A281C]">Recent Attendance</h2>
          <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
                <tr>
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2 text-right">Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A281C]/10">
                {emp.attendance.length === 0 ? (
                  <tr><td colSpan={3} className="px-4 py-6 text-center text-[#4A281C]/60">No attendance yet.</td></tr>
                ) : (
                  emp.attendance.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-2 font-mono text-xs">{a.attendanceDate}</td>
                      <td className="px-4 py-2 capitalize">{a.status.replace(/_/g, " ")}</td>
                      <td className="px-4 py-2 text-right font-mono">{a.hoursWorked}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[#4A281C]">Assigned Tasks</h2>
          <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
                <tr>
                  <th className="px-4 py-2">Task</th>
                  <th className="px-4 py-2">Due</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A281C]/10">
                {emp.tasks.length === 0 ? (
                  <tr><td colSpan={3} className="px-4 py-6 text-center text-[#4A281C]/60">No tasks assigned.</td></tr>
                ) : (
                  emp.tasks.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-2 font-medium text-[#4A281C]">{t.title}</td>
                      <td className="px-4 py-2 font-mono text-xs">{t.dueDate || "—"}</td>
                      <td className="px-4 py-2 capitalize">{t.status.replace(/_/g, " ")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

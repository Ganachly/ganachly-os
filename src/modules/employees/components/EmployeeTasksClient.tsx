"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createEmployeeTaskAction, updateEmployeeTaskStatusAction } from "../actions";
import type { EmployeeRow, EmployeeTaskRow, TaskPriority, TaskStatus } from "../types";

interface Props {
  employees: EmployeeRow[];
  tasks: EmployeeTaskRow[];
  defaultDate: string;
  canManage: boolean;
}

export function EmployeeTasksClient({ employees, tasks, defaultDate, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [employeeId, setEmployeeId] = useState(employees[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(defaultDate);
  const [priority, setPriority] = useState<TaskPriority>("medium");

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createEmployeeTaskAction({
        employeeId,
        title,
        dueDate: dueDate || null,
        priority,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Task assigned.");
      setTitle("");
      router.refresh();
    });
  }

  function changeStatus(id: string, status: TaskStatus) {
    startTransition(async () => {
      const res = await updateEmployeeTaskStatusAction({ id, status });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Task updated.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canManage && employees.length > 0 && (
        <Card className="border-[#4A281C]/15">
          <CardHeader>
            <CardTitle className="text-base text-[#4A281C]">Assign Task</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-6 sm:items-end">
              <div className="space-y-1">
                <Label>Employee</Label>
                <select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Task Title *</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sanitize ovens & chillers" required />
              </div>
              <div className="space-y-1">
                <Label>Due Date</Label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Priority</Label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                {isPending ? "Assigning..." : "Assign"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Task</th>
              <th className="px-4 py-3">Assigned To</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No staff tasks assigned yet.
                </td>
              </tr>
            ) : (
              tasks.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-medium text-[#4A281C]">{t.title}</td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">{t.employeeName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{t.dueDate || "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">{t.priority}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        t.status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }
                    >
                      {t.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canManage && t.status !== "completed" && t.status !== "cancelled" && (
                      <Button size="sm" variant="ghost" onClick={() => changeStatus(t.id, "completed")}>
                        Mark Done
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

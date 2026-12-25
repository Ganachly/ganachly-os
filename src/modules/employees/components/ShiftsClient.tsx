"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createShiftAction, updateShiftStatusAction } from "../actions";
import type { EmployeeRow, EmployeeShiftRow, ShiftStatus } from "../types";

interface Props {
  employees: EmployeeRow[];
  shifts: EmployeeShiftRow[];
  defaultDate: string;
  canManage: boolean;
}

export function ShiftsClient({ employees, shifts, defaultDate, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [employeeId, setEmployeeId] = useState(employees[0]?.id ?? "");
  const [shiftDate, setShiftDate] = useState(defaultDate);
  const [shiftName, setShiftName] = useState("Morning");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");
  const [notes, setNotes] = useState("");

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createShiftAction({
        employeeId,
        shiftDate,
        shiftName,
        startTime,
        endTime,
        status: "scheduled",
        notes,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Shift scheduled.");
      setNotes("");
      router.refresh();
    });
  }

  function changeStatus(id: string, status: ShiftStatus) {
    startTransition(async () => {
      const res = await updateShiftStatusAction({ id, status });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Shift updated.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canManage && employees.length > 0 && (
        <Card className="border-[#4A281C]/15">
          <CardHeader>
            <CardTitle className="text-base text-[#4A281C]">Schedule Shift</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-6 sm:items-end">
              <div className="space-y-1 sm:col-span-2">
                <Label>Employee</Label>
                <select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName} ({emp.employeeCode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Date</Label>
                <Input type="date" value={shiftDate} onChange={(e) => setShiftDate(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>Shift Name</Label>
                <Input value={shiftName} onChange={(e) => setShiftName(e.target.value)} placeholder="Morning / Stall" />
              </div>
              <div className="space-y-1">
                <Label>Start – End</Label>
                <div className="flex gap-1">
                  <Input value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                  <Input value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                </div>
              </div>
              <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                {isPending ? "Saving..." : "Schedule"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Shift</th>
              <th className="px-4 py-3">Hours</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {shifts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No shifts scheduled yet.
                </td>
              </tr>
            ) : (
              shifts.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-mono text-xs">{s.shiftDate}</td>
                  <td className="px-4 py-3 font-medium text-[#4A281C]">{s.employeeName}</td>
                  <td className="px-4 py-3">{s.shiftName}</td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">
                    {s.startTime} – {s.endTime}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        s.status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : s.status === "missed"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-900"
                      }
                    >
                      {s.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canManage && s.status === "scheduled" && (
                      <div className="inline-flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => changeStatus(s.id, "completed")}>
                          Complete
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => changeStatus(s.id, "missed")}>
                          Missed
                        </Button>
                      </div>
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

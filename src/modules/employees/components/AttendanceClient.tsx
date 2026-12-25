"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { recordAttendanceAction } from "../actions";
import type { AttendanceStatus, EmployeeAttendanceRow, EmployeeRow } from "../types";

interface Props {
  employees: EmployeeRow[];
  records: EmployeeAttendanceRow[];
  defaultDate: string;
  canManage: boolean;
}

export function AttendanceClient({ employees, records, defaultDate, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [employeeId, setEmployeeId] = useState(employees[0]?.id ?? "");
  const [attendanceDate, setAttendanceDate] = useState(defaultDate);
  const [status, setStatus] = useState<AttendanceStatus>("present");
  const [checkIn, setCheckIn] = useState("09:00");
  const [checkOut, setCheckOut] = useState("18:00");
  const [hours, setHours] = useState("9");
  const [notes, setNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await recordAttendanceAction({
        employeeId,
        attendanceDate,
        status,
        checkInTime: checkIn,
        checkOutTime: checkOut,
        hoursWorked: hours || "0",
        notes,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Attendance saved.");
      setNotes("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canManage && employees.length > 0 && (
        <Card className="border-[#4A281C]/15">
          <CardHeader>
            <CardTitle className="text-base text-[#4A281C]">Mark Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-4 lg:grid-cols-7 sm:items-end">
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
                <Input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>Status</Label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AttendanceStatus)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="present">Present</option>
                  <option value="half_day">Half Day</option>
                  <option value="absent">Absent</option>
                  <option value="leave">Leave</option>
                  <option value="holiday">Holiday</option>
                  <option value="off">Weekly Off</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Check In / Out</Label>
                <div className="flex gap-1">
                  <Input value={checkIn} onChange={(e) => setCheckIn(e.target.value)} placeholder="09:00" />
                  <Input value={checkOut} onChange={(e) => setCheckOut(e.target.value)} placeholder="18:00" />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Hours</Label>
                <Input type="number" step="0.5" min="0" value={hours} onChange={(e) => setHours(e.target.value)} />
              </div>
              <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                {isPending ? "Saving..." : "Save"}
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
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Timing</th>
              <th className="px-4 py-3 text-right">Hours</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {records.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No attendance entries recorded yet.
                </td>
              </tr>
            ) : (
              records.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono text-xs">{r.attendanceDate}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{r.employeeName}</div>
                    <div className="font-mono text-xs text-[#4A281C]/55">{r.employeeCode}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        r.status === "present"
                          ? "bg-emerald-100 text-emerald-800"
                          : r.status === "absent"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-900"
                      }
                    >
                      {r.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">
                    {r.checkInTime || "—"} – {r.checkOutTime || "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{r.hoursWorked}</td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/65">{r.notes || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

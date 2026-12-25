"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { saveEmployeeAction } from "../actions";
import type { EmployeeRow, EmploymentStatus, EmploymentType } from "../types";

interface Props {
  employees: EmployeeRow[];
  defaultDate: string;
  canManage: boolean;
}

export function EmployeesClient({ employees, defaultDate, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeRow | null>(null);

  const [code, setCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [roleTitle, setRoleTitle] = useState("Baker");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [joiningDate, setJoiningDate] = useState(defaultDate);
  const [employmentType, setEmploymentType] = useState<EmploymentType>("full_time");
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus>("active");
  const [notes, setNotes] = useState("");

  function openNew() {
    setEditing(null);
    setCode("");
    setFullName("");
    setRoleTitle("Baker");
    setPhone("");
    setEmail("");
    setEmergencyContact("");
    setJoiningDate(defaultDate);
    setEmploymentType("full_time");
    setEmploymentStatus("active");
    setNotes("");
    setOpen(true);
  }

  function openEdit(emp: EmployeeRow) {
    setEditing(emp);
    setCode(emp.employeeCode);
    setFullName(emp.fullName);
    setRoleTitle(emp.roleTitle);
    setPhone(emp.phone);
    setEmail(emp.email);
    setEmergencyContact(emp.emergencyContact);
    setJoiningDate(emp.joiningDate);
    setEmploymentType(emp.employmentType);
    setEmploymentStatus(emp.employmentStatus);
    setNotes(emp.notes);
    setOpen(true);
  }

  function handleSave() {
    startTransition(async () => {
      const res = await saveEmployeeAction({
        id: editing?.id,
        employeeCode: code,
        fullName,
        roleTitle,
        phone,
        email,
        emergencyContact,
        joiningDate,
        employmentType,
        employmentStatus,
        notes,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(editing ? "Employee updated." : "Employee added.");
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Button onClick={openNew} className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Plus className="mr-1.5 h-4 w-4" />
            Add Employee
          </Button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Employee / Code</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Type / Joined</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {employees.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No employees added yet. Add kitchen staff, counter staff, or casual event helpers.
                </td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/employees/${emp.id}`}
                      className="font-medium text-[#4A281C] hover:underline"
                    >
                      {emp.fullName}
                    </Link>
                    <div className="font-mono text-xs text-[#4A281C]/55">{emp.employeeCode}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-[#4A281C]/80">{emp.roleTitle}</td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">
                    <div>{emp.phone || "—"}</div>
                    <div>{emp.email || ""}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">
                    <div className="capitalize">{emp.employmentType.replace(/_/g, " ")}</div>
                    <div className="text-[#4A281C]/55">Joined {emp.joiningDate}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        emp.employmentStatus === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : emp.employmentStatus === "on_leave"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-slate-100 text-slate-700"
                      }
                    >
                      {emp.employmentStatus.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/employees/${emp.id}`}>View</Link>
                    </Button>
                    {canManage && (
                      <Button size="sm" variant="ghost" onClick={() => openEdit(emp)}>
                        Edit
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Employee" : "New Employee"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="space-y-1">
              <Label>Code *</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="EMP-001" />
            </div>
            <div className="space-y-1">
              <Label>Full Name *</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Staff Name" />
            </div>
            <div className="space-y-1">
              <Label>Role Title</Label>
              <Input value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Pastry Chef / POS" />
            </div>
            <div className="space-y-1">
              <Label>Joining Date</Label>
              <Input type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Employment Type</Label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="event_casual">Event Casual</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <select
                value={employmentStatus}
                onChange={(e) => setEmploymentStatus(e.target.value as EmploymentStatus)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="resigned">Resigned</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Emergency Contact</Label>
              <Input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} placeholder="Name & phone" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Notes</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Save Employee"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

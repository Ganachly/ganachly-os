"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/decimal";
import {
  generateSalaryRecordAction,
  saveCompensationAction,
  updateSalaryStatusAction,
} from "../actions";
import type {
  EmployeeCompensationRow,
  EmployeeRow,
  PayBasis,
  SalaryPaymentStatus,
  SalaryRecordRow,
} from "../types";

interface Props {
  employees: EmployeeRow[];
  compensations: EmployeeCompensationRow[];
  salaryRecords: SalaryRecordRow[];
  defaultDate: string;
}

export function PayrollClient({
  employees,
  compensations,
  salaryRecords,
  defaultDate,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [compOpen, setCompOpen] = useState(false);
  const [cEmpId, setCEmpId] = useState(employees[0]?.id ?? "");
  const [cBasis, setCBasis] = useState<PayBasis>("monthly");
  const [cBase, setCBase] = useState("0");
  const [cHra, setCHra] = useState("0");
  const [cOther, setCOther] = useState("0");
  const [cDed, setCDed] = useState("0");
  const [cBank, setCBank] = useState("");
  const [cAcct, setCAcct] = useState("");
  const [cIfsc, setCIfsc] = useState("");
  const [cFrom, setCFrom] = useState(defaultDate);

  const [year, month] = defaultDate.split("-").map(Number);
  const [sEmpId, setSEmpId] = useState(compensations[0]?.employeeId ?? employees[0]?.id ?? "");
  const [sMonth, setSMonth] = useState(String(month || 1));
  const [sYear, setSYear] = useState(String(year || 2026));
  const [sDays, setSDays] = useState("30");
  const [sStdDays, setSStdDays] = useState("30");
  const [sOvertime, setSOvertime] = useState("0");
  const [sAdvance, setSAdvance] = useState("0");
  const [sOtherDed, setSOtherDed] = useState("0");

  function openCompEdit(c?: EmployeeCompensationRow) {
    if (c) {
      setCEmpId(c.employeeId);
      setCBasis(c.payBasis);
      setCBase(c.baseSalary);
      setCHra(c.hraAllowance);
      setCOther(c.otherAllowances);
      setCDed(c.defaultDeductions);
      setCBank(c.bankName);
      setCAcct(c.bankAccountMasked);
      setCIfsc(c.ifscCode);
      setCFrom(c.effectiveFrom);
    } else {
      setCEmpId(employees[0]?.id ?? "");
      setCBasis("monthly");
      setCBase("0");
      setCHra("0");
      setCOther("0");
      setCDed("0");
      setCBank("");
      setCAcct("");
      setCIfsc("");
      setCFrom(defaultDate);
    }
    setCompOpen(true);
  }

  function submitComp() {
    startTransition(async () => {
      const res = await saveCompensationAction({
        employeeId: cEmpId,
        payBasis: cBasis,
        baseSalary: cBase,
        hraAllowance: cHra,
        otherAllowances: cOther,
        defaultDeductions: cDed,
        bankName: cBank,
        bankAccountMasked: cAcct,
        ifscCode: cIfsc,
        effectiveFrom: cFrom,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Compensation saved.");
      setCompOpen(false);
      router.refresh();
    });
  }

  function submitGenerate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await generateSalaryRecordAction({
        employeeId: sEmpId,
        periodMonth: Number(sMonth),
        periodYear: Number(sYear),
        daysWorked: sDays,
        standardDaysInMonth: Number(sStdDays || 30),
        overtimeBonus: sOvertime,
        advancesDeducted: sAdvance,
        otherDeductions: sOtherDed,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Draft salary generated · Net Payable: ${formatINR(res.data.netPayable)}`);
      router.refresh();
    });
  }

  function updateStatus(id: string, status: SalaryPaymentStatus) {
    startTransition(async () => {
      const res = await updateSalaryStatusAction({
        id,
        paymentStatus: status,
        paymentDate: status === "paid" ? defaultDate : null,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Salary marked as ${status}.`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-semibold">Restricted Payroll — Compliance Review Required</p>
          <p className="mt-0.5 text-amber-900/85">
            Access is strictly gated by <code>employees.payroll_view</code> and PostgreSQL RLS. Calculations are configurable and do not automatically assume statutory PF, ESI, PT, or TDS applicability — review figures with your CA before releasing payouts.
          </p>
        </div>
      </div>

      {/* Compensation Structures */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#4A281C]">
            <ShieldCheck className="h-5 w-5 text-[#C58B55]" />
            Salary Structures
          </h2>
          {employees.length > 0 && (
            <Button size="sm" onClick={() => openCompEdit()} className="bg-[#4A281C] text-[#FFF4E3]">
              Configure Salary
            </Button>
          )}
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
              <tr>
                <th className="px-4 py-2.5">Employee</th>
                <th className="px-4 py-2.5">Basis</th>
                <th className="px-4 py-2.5 text-right">Base</th>
                <th className="px-4 py-2.5 text-right">Allowances</th>
                <th className="px-4 py-2.5 text-right">Default Ded.</th>
                <th className="px-4 py-2.5">Bank</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4A281C]/10">
              {compensations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-[#4A281C]/60">
                    No salary structures configured yet.
                  </td>
                </tr>
              ) : (
                compensations.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-2.5 font-medium text-[#4A281C]">
                      {c.employeeName} <span className="font-mono text-xs text-[#4A281C]/55">({c.employeeCode})</span>
                    </td>
                    <td className="px-4 py-2.5 capitalize">{c.payBasis}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{formatINR(c.baseSalary)}</td>
                    <td className="px-4 py-2.5 text-right font-mono">
                      {formatINR(Number(c.hraAllowance) + Number(c.otherAllowances))}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono">{formatINR(c.defaultDeductions)}</td>
                    <td className="px-4 py-2.5 text-xs text-[#4A281C]/70">
                      {c.bankName ? `${c.bankName} ${c.bankAccountMasked}` : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Button size="sm" variant="ghost" onClick={() => openCompEdit(c)}>
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generate Monthly Salary */}
      {compensations.length > 0 && (
        <Card className="border-[#4A281C]/15">
          <CardHeader>
            <CardTitle className="text-base text-[#4A281C]">Generate Monthly Salary Record</CardTitle>
            <CardDescription>
              Creates a draft payable computed from the employee&apos;s compensation structure and decimal-safe proration.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitGenerate} className="grid gap-3 sm:grid-cols-4 lg:grid-cols-8 sm:items-end">
              <div className="space-y-1 sm:col-span-2">
                <Label>Employee</Label>
                <select
                  value={sEmpId}
                  onChange={(e) => setSEmpId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {compensations.map((c) => (
                    <option key={c.employeeId} value={c.employeeId}>
                      {c.employeeName} ({c.payBasis})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Month / Year</Label>
                <div className="flex gap-1">
                  <Input type="number" min="1" max="12" value={sMonth} onChange={(e) => setSMonth(e.target.value)} />
                  <Input type="number" min="2020" max="2100" value={sYear} onChange={(e) => setSYear(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Days / Std</Label>
                <div className="flex gap-1">
                  <Input type="number" step="0.5" min="0" value={sDays} onChange={(e) => setSDays(e.target.value)} />
                  <Input type="number" min="1" max="31" value={sStdDays} onChange={(e) => setSStdDays(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Overtime (₹)</Label>
                <Input type="number" step="0.01" min="0" value={sOvertime} onChange={(e) => setSOvertime(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Advance (₹)</Label>
                <Input type="number" step="0.01" min="0" value={sAdvance} onChange={(e) => setSAdvance(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Other Ded. (₹)</Label>
                <Input type="number" step="0.01" min="0" value={sOtherDed} onChange={(e) => setSOtherDed(e.target.value)} />
              </div>
              <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                {isPending ? "Generating..." : "Generate"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Salary Register */}
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Period</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3 text-right">Days</th>
              <th className="px-4 py-3 text-right">Gross</th>
              <th className="px-4 py-3 text-right">Bonus</th>
              <th className="px-4 py-3 text-right">Deductions</th>
              <th className="px-4 py-3 text-right">Net Payable</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {salaryRecords.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No salary records generated yet.
                </td>
              </tr>
            ) : (
              salaryRecords.map((sr) => (
                <tr key={sr.id}>
                  <td className="px-4 py-3 font-mono text-xs">
                    {sr.periodYear}-{String(sr.periodMonth).padStart(2, "0")}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#4A281C]">{sr.employeeName}</td>
                  <td className="px-4 py-3 text-right font-mono">{sr.daysWorked}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(sr.grossSalary)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(sr.overtimeBonus)}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {formatINR(Number(sr.advancesDeducted) + Number(sr.otherDeductions))}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold">{formatINR(sr.netPayable)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        sr.paymentStatus === "paid"
                          ? "bg-emerald-100 text-emerald-800"
                          : sr.paymentStatus === "approved"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-amber-100 text-amber-900"
                      }
                    >
                      {sr.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {sr.paymentStatus === "draft" && (
                      <Button size="sm" variant="ghost" onClick={() => updateStatus(sr.id, "approved")}>
                        Approve
                      </Button>
                    )}
                    {sr.paymentStatus === "approved" && (
                      <Button size="sm" variant="ghost" onClick={() => updateStatus(sr.id, "paid")}>
                        Mark Paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={compOpen} onOpenChange={setCompOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Configure Employee Compensation</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="col-span-2 space-y-1">
              <Label>Employee</Label>
              <select
                value={cEmpId}
                onChange={(e) => setCEmpId(e.target.value)}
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
              <Label>Pay Basis</Label>
              <select
                value={cBasis}
                onChange={(e) => setCBasis(e.target.value as PayBasis)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="monthly">Monthly</option>
                <option value="daily">Daily</option>
                <option value="hourly">Hourly</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Effective From</Label>
              <Input type="date" value={cFrom} onChange={(e) => setCFrom(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Base Salary (₹)</Label>
              <Input type="number" step="0.01" min="0" value={cBase} onChange={(e) => setCBase(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>HRA Allowance (₹)</Label>
              <Input type="number" step="0.01" min="0" value={cHra} onChange={(e) => setCHra(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Other Allowances (₹)</Label>
              <Input type="number" step="0.01" min="0" value={cOther} onChange={(e) => setCOther(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Default Deductions (₹)</Label>
              <Input type="number" step="0.01" min="0" value={cDed} onChange={(e) => setCDed(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Bank Name</Label>
              <Input value={cBank} onChange={(e) => setCBank(e.target.value)} placeholder="HDFC Bank" />
            </div>
            <div className="space-y-1">
              <Label>Masked Account No.</Label>
              <Input value={cAcct} onChange={(e) => setCAcct(e.target.value)} placeholder="XXXX-1234" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>IFSC Code</Label>
              <Input value={cIfsc} onChange={(e) => setCIfsc(e.target.value.toUpperCase())} placeholder="HDFC0000123" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompOpen(false)}>Cancel</Button>
            <Button onClick={submitComp} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Save Structure"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

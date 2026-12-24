"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/decimal";
import { recordExpenseAction } from "../actions";
import type { ExpenseCategoryRow, ExpenseRow } from "../types";

interface Props {
  expenses: ExpenseRow[];
  categories: ExpenseCategoryRow[];
  canManage: boolean;
  todayIso: string;
}

export function ExpensesClient({ expenses, categories, canManage, todayIso }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [expenseDate, setExpenseDate] = useState(todayIso);
  const [vendorName, setVendorName] = useState("");
  const [taxableAmount, setTaxableAmount] = useState("");
  const [gstRatePercent, setGstRatePercent] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi" | "bank_transfer" | "card" | "cheque" | "payable">("upi");
  const [itcEligibility, setItcEligibility] = useState<"eligible" | "ineligible" | "not_applicable">("not_applicable");
  const [description, setDescription] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await recordExpenseAction({
        categoryId,
        expenseDate,
        vendorName,
        taxableAmount,
        gstRatePercent: gstRatePercent || "0",
        paymentMethod,
        itcEligibility,
        description,
        idempotencyKey: `exp_${Date.now()}`,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Expense ${res.data.expenseNumber} posted (${formatINR(res.data.totalAmount)}).`);
      setVendorName("");
      setTaxableAmount("");
      setDescription("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canManage && categories.length > 0 && (
        <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm sm:grid-cols-4 sm:items-end">
          <div className="space-y-1">
            <Label className="text-xs">Category *</Label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Date *</Label>
            <Input type="date" required value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Vendor</Label>
            <Input value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="e.g. DHBVN, Landlord" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Taxable Amount (₹) *</Label>
            <Input type="number" step="0.01" required value={taxableAmount} onChange={(e) => setTaxableAmount(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">GST Rate (%)</Label>
            <Input type="number" step="0.01" value={gstRatePercent} onChange={(e) => setGstRatePercent(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Method</Label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="cheque">Cheque</option>
              <option value="payable">Payable (Unpaid)</option>
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">ITC Status</Label>
            <select value={itcEligibility} onChange={(e) => setItcEligibility(e.target.value as typeof itcEligibility)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              <option value="not_applicable">N/A</option>
              <option value="eligible">Eligible ITC</option>
              <option value="ineligible">Ineligible</option>
            </select>
          </div>
          <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            Record Expense
          </Button>
          <div className="sm:col-span-4 space-y-1">
            <Label className="text-xs">Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Monthly bakery electricity bill..." />
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Expense # / Date</th>
              <th className="px-4 py-3">Category / Vendor</th>
              <th className="px-4 py-3 text-right">Taxable</th>
              <th className="px-4 py-3 text-right">GST</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3">Method / ITC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No expenses recorded yet.
                </td>
              </tr>
            ) : (
              expenses.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-medium text-[#4A281C]">{e.expenseNumber}</div>
                    <div className="text-xs text-[#4A281C]/60">{e.expenseDate}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{e.categoryName}</div>
                    <div className="text-xs text-[#4A281C]/60">{e.vendorName || e.description || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(e.taxableAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(e.taxAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-[#4A281C]">{formatINR(e.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-xs uppercase">{e.paymentMethod}</Badge>
                    {e.itcEligibility === "eligible" && (
                      <Badge className="ml-1 bg-emerald-100 text-emerald-800 text-[10px]">ITC</Badge>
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

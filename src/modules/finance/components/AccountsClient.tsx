"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { createAccountAction } from "../actions";
import type { AccountRow, AccountType } from "../types";

interface Props {
  accounts: AccountRow[];
  canManage: boolean;
}

export function AccountsClient({ accounts, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("expense");
  const [normalBalance, setNormalBalance] = useState<"debit" | "credit">("debit");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createAccountAction({
        code,
        name,
        accountType,
        normalBalance,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Account added to Chart of Accounts.");
      setCode("");
      setName("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canManage && (
        <form onSubmit={handleAdd} className="grid gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm sm:grid-cols-5 sm:items-end">
          <div className="space-y-1">
            <Label className="text-xs">Code *</Label>
            <Input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="6100" />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs">Account Name *</Label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Packaging Printing" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Type</Label>
            <select
              value={accountType}
              onChange={(e) => {
                const t = e.target.value as AccountType;
                setAccountType(t);
                setNormalBalance(["asset", "cogs", "expense"].includes(t) ? "debit" : "credit");
              }}
              className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
            >
              <option value="asset">Asset</option>
              <option value="liability">Liability</option>
              <option value="equity">Equity</option>
              <option value="revenue">Revenue</option>
              <option value="cogs">COGS</option>
              <option value="expense">Expense</option>
              <option value="other_income">Other Income</option>
              <option value="tax">Tax</option>
            </select>
          </div>
          <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            <Plus className="mr-1 h-4 w-4" /> Add
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Account Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Normal Balance</th>
              <th className="px-4 py-3">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {accounts.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-2.5 font-mono font-semibold text-[#4A281C]">{a.code}</td>
                <td className="px-4 py-2.5">
                  <div className="font-medium text-[#4A281C]">{a.name}</div>
                  {a.description && <div className="text-xs text-[#4A281C]/60">{a.description}</div>}
                </td>
                <td className="px-4 py-2.5">
                  <Badge variant="outline" className="capitalize">{a.accountType.replace(/_/g, " ")}</Badge>
                </td>
                <td className="px-4 py-2.5 capitalize text-xs text-[#4A281C]/75">{a.normalBalance}</td>
                <td className="px-4 py-2.5 text-xs text-[#4A281C]/60">{a.isSystem ? "System" : "Custom"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { ReportDateRange, ReportKind } from "../types";

interface Props {
  reportKind: ReportKind;
  range: ReportDateRange;
  basis: string;
  canExport: boolean;
}

export function ReportToolbar({ reportKind, range, basis, canExport }: Props) {
  const router = useRouter();
  const [from, setFrom] = useState(range.from);
  const [to, setTo] = useState(range.to);

  function applyRange(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/reports/${reportKind}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-3 shadow-sm print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <form onSubmit={applyRange} className="flex flex-wrap items-center gap-2">
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-36 h-9 text-xs" />
          <span className="text-xs text-[#4A281C]/60">to</span>
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-36 h-9 text-xs" />
          <Button type="submit" size="sm" variant="outline">
            Apply
          </Button>
        </form>
        <Badge variant="secondary" className="text-[11px]">
          Basis: {basis}
        </Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        {canExport && (
          <>
            <Button asChild size="sm" variant="outline">
              <a
                href={`/api/v1/exports/reports?report=${reportKind}&from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}&format=csv`}
              >
                <Download className="mr-1.5 h-3.5 w-3.5" /> CSV
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a
                href={`/api/v1/exports/reports?report=${reportKind}&from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}&format=excel`}
              >
                <Download className="mr-1.5 h-3.5 w-3.5" /> Excel
              </a>
            </Button>
          </>
        )}
        <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
          <Printer className="mr-1.5 h-3.5 w-3.5" /> Print / PDF
        </Button>
      </div>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sparkles, Send, AlertTriangle, ShieldCheck, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiQueryLogRow, AiQueryResponse } from "../types";

const EXAMPLE_PROMPTS = [
  "What were my sales, collections, and expenses in this period?",
  "Which raw materials are running low or expiring soon?",
  "How much Cash, UPI, and Bank collection did I receive?",
  "What is my total outstanding supplier payment and customer receivable?",
  "Summarize my latest settled event profitability and wastage %.",
];

interface Props {
  geminiConfigured: boolean;
  modelName: string;
  canQuery: boolean;
  recentLogs: AiQueryLogRow[];
}

export function AiAssistantClient({
  geminiConfigured,
  modelName,
  canQuery,
  recentLogs,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [prompt, setPrompt] = useState("");
  const [range, setRange] = useState("this_month");
  const [result, setResult] = useState<AiQueryResponse | null>(null);

  function ask(question: string) {
    if (!question.trim()) return;
    startTransition(async () => {
      const resp = await fetch("/api/v1/ai-assistant/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: question, range }),
      });
      const json = (await resp.json()) as AiQueryResponse & {
        error?: { message?: string };
      };
      if (!resp.ok) {
        toast.error(json.error?.message ?? "Query failed.");
        return;
      }
      setResult(json);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {!geminiConfigured && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="space-y-1">
            <p className="font-semibold">Google Gemini API Key Not Configured</p>
            <p className="text-xs text-amber-900/85">
              Add <code>GEMINI_API_KEY</code> (server-only, never <code>NEXT_PUBLIC_</code>) and optional <code>GEMINI_MODEL={modelName}</code> to <code>.env.local</code> and restart the server. All ordinary ERP modules continue working normally without it. You can still test queries below to preview the exact RBAC-scoped database context.
            </p>
          </div>
        </div>
      )}

      <Card className="border-[#4A281C]/15">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base text-[#4A281C]">
                <Sparkles className="h-4 w-4 text-[#C58B55]" />
                Ask Ganachly AI (Read-Only)
              </CardTitle>
              <CardDescription>
                Grounded strictly in your authorised PostgreSQL records. Payroll is never sent to external AI providers.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={geminiConfigured ? "success" : "secondary"}>
                {geminiConfigured ? `Gemini Ready (${modelName})` : "Preview Mode (No Key)"}
              </Badge>
              <Badge variant="outline" className="gap-1 text-[10px]">
                <ShieldCheck className="h-3 w-3" /> Read-Only
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_PROMPTS.map((q) => (
              <Button
                key={q}
                type="button"
                size="sm"
                variant="outline"
                disabled={!canQuery || isPending}
                onClick={() => {
                  setPrompt(q);
                  ask(q);
                }}
                className="text-xs h-auto py-1.5 text-left"
              >
                {q}
              </Button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(prompt);
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm sm:w-44"
            >
              <option value="today">Today (IST)</option>
              <option value="yesterday">Yesterday</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
              <option value="prev_month">Previous Month</option>
              <option value="fy">Financial Year</option>
            </select>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask about sales, collections, low stock, expenses, or event profit..."
              className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              disabled={!canQuery || isPending}
            />
            <Button
              type="submit"
              disabled={!canQuery || isPending || prompt.trim().length < 3}
              className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]"
            >
              <Send className="mr-1.5 h-4 w-4" />
              {isPending ? "Analyzing..." : "Ask AI"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card className={result.status === "error" ? "border-rose-200 bg-rose-50/40" : "border-[#C58B55]/50 bg-[#FFF4E3]/30"}>
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-sm text-[#4A281C] flex items-center gap-2">
                {result.status === "error" ? (
                  <AlertTriangle className="h-4 w-4 text-rose-700" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#C58B55]" />
                )}
                Response · {result.dateRangeLabel}
              </CardTitle>
              <div className="flex flex-wrap gap-1">
                {result.permittedDomains.map((d) => (
                  <Badge key={d} variant="outline" className="text-[10px]">
                    {d}
                  </Badge>
                ))}
                <Badge variant="secondary" className="text-[10px] font-mono">
                  {result.latencyMs}ms
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.answer ? (
              <div className="whitespace-pre-wrap text-sm text-[#4A281C] leading-relaxed">
                {result.answer}
              </div>
            ) : (
              <p className="text-sm text-[#4A281C]/85">{result.message}</p>
            )}
            {result.restrictedDomains.length > 0 && (
              <p className="text-[11px] text-[#4A281C]/60">
                Excluded / restricted domains: {result.restrictedDomains.join(", ")}
              </p>
            )}
            {result.status === "unconfigured" && result.summarySnapshot && (
              <pre className="max-h-60 overflow-auto rounded-lg bg-white/90 border border-[#4A281C]/10 p-3 text-[11px] font-mono text-[#4A281C]">
                {JSON.stringify(result.summarySnapshot, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        <h2 className="text-base font-semibold text-[#4A281C]">Recent AI Query Audit Log</h2>
        <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
              <tr>
                <th className="px-4 py-2.5">Question</th>
                <th className="px-4 py-2.5">Range</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4A281C]/10">
              {recentLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[#4A281C]/60">
                    No queries logged yet.
                  </td>
                </tr>
              ) : (
                recentLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2.5 max-w-md truncate">{l.prompt}</td>
                    <td className="px-4 py-2.5 text-xs text-[#4A281C]/70">{l.dateRangeLabel || "—"}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={l.status === "answered" ? "success" : "secondary"} className="text-[10px]">
                        {l.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs">{l.latencyMs}ms</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

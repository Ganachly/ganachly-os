"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { AuditLogRow } from "@/modules/audit-logs/types";

interface AuditLogsViewerProps {
  rows: AuditLogRow[];
  total: number;
  page: number;
  pageSize: number;
  modules: string[];
  initialFilters: {
    module: string;
    severity: string;
    search: string;
  };
}

export function AuditLogsViewer({
  rows,
  total,
  page,
  pageSize,
  modules,
  initialFilters,
}: AuditLogsViewerProps) {
  const router = useRouter();
  const [moduleFilter, setModuleFilter] = useState(initialFilters.module);
  const [severityFilter, setSeverityFilter] = useState(initialFilters.severity);
  const [search, setSearch] = useState(initialFilters.search);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const applyFilters = (nextPage = 1) => {
    const qs = new URLSearchParams();
    if (moduleFilter && moduleFilter !== "all") qs.set("module", moduleFilter);
    if (severityFilter && severityFilter !== "all")
      qs.set("severity", severityFilter);
    if (search.trim()) qs.set("search", search.trim());
    if (nextPage > 1) qs.set("page", String(nextPage));
    const queryStr = qs.toString();
    router.push(queryStr ? `/audit-logs?${queryStr}` : "/audit-logs");
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
            <Input
              className="pl-9"
              placeholder="Search action, email, or entity ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") applyFilters(1);
              }}
            />
          </div>
          <select
            aria-label="Filter by module"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
          >
            <option value="all">All modules</option>
            {modules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
          >
            <option value="all">All severities</option>
            <option value="info">info</option>
            <option value="warning">warning</option>
            <option value="critical">critical</option>
          </select>
          <Button type="button" size="sm" onClick={() => applyFilters(1)}>
            Apply
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setModuleFilter("all");
              setSeverityFilter("all");
              setSearch("");
              router.push("/audit-logs");
            }}
          >
            Clear
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No audit events match the current filters yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-cocoa-muted bg-cream-soft/40">
                    <th className="py-2.5 pl-4 pr-2 w-8" />
                    <th className="py-2.5 pr-4">Timestamp (IST)</th>
                    <th className="py-2.5 pr-4">Actor</th>
                    <th className="py-2.5 pr-4">Module</th>
                    <th className="py-2.5 pr-4">Action</th>
                    <th className="py-2.5 pr-4">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {rows.map((row) => {
                    const expanded = expandedId === row.id;
                    return (
                      <tr
                        key={row.id}
                        className="hover:bg-sand-soft/30 align-top"
                      >
                        <td className="py-3 pl-4 pr-2">
                          <button
                            type="button"
                            aria-label="Toggle payload"
                            onClick={() =>
                              setExpandedId(expanded ? null : row.id)
                            }
                            className="text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {expanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 pr-4 text-xs font-mono tabular-nums whitespace-nowrap">
                          {new Date(row.createdAt).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {row.actorEmail ?? "system"}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge variant="outline" className="text-[11px]">
                            {row.module}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="font-mono text-xs font-medium">
                            {row.action}
                          </span>
                          {row.entityId ? (
                            <span className="block text-[11px] text-muted-foreground font-mono">
                              {row.entityType}: {row.entityId}
                            </span>
                          ) : null}
                          {expanded ? (
                            <pre className="mt-2 max-w-xl overflow-x-auto rounded-md bg-muted p-2.5 text-[11px] font-mono">
                              {JSON.stringify(
                                {
                                  before: row.beforeData,
                                  after: row.afterData,
                                  metadata: row.metadata,
                                  requestId: row.requestId,
                                },
                                null,
                                2
                              )}
                            </pre>
                          ) : null}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge
                            variant={
                              row.severity === "critical"
                                ? "destructive"
                                : row.severity === "warning"
                                ? "warning"
                                : "secondary"
                            }
                          >
                            {row.severity}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing page {page} of {totalPages} ({total} total events)
        </span>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => applyFilters(page - 1)}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => applyFilters(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

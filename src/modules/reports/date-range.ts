import type { ReportDateRange } from "./types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function getIstTodayYmd(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function resolveReportDateRange(
  fromParam?: string | null,
  toParam?: string | null,
  now: Date = new Date()
): ReportDateRange {
  const today = getIstTodayYmd(now);
  const [y, m] = today.split("-");
  const monthStart = `${y}-${m}-01`;

  const from = fromParam && DATE_RE.test(fromParam) ? fromParam : monthStart;
  const to = toParam && DATE_RE.test(toParam) ? toParam : today;

  if (from > to) {
    return { from: to, to: from, label: `${to} to ${from}` };
  }
  return { from, to, label: `${from} to ${to}` };
}

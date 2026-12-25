import type { DashboardDateRange, DashboardRangePreset } from "./types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function formatIstYmd(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addDaysYmd(ymd: string, delta: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, (d ?? 1) + delta));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export function resolveDashboardDateRange(params: {
  preset?: string | null;
  from?: string | null;
  to?: string | null;
  now?: Date;
}): DashboardDateRange {
  const today = formatIstYmd(params.now ?? new Date());
  const [yStr, mStr] = today.split("-");
  const y = Number(yStr);
  const m = Number(mStr);

  const rawPreset = (params.preset ?? "this_month") as DashboardRangePreset;

  if (
    rawPreset === "custom" &&
    params.from &&
    params.to &&
    DATE_RE.test(params.from) &&
    DATE_RE.test(params.to)
  ) {
    const from = params.from <= params.to ? params.from : params.to;
    const to = params.from <= params.to ? params.to : params.from;
    return { preset: "custom", from, to, label: `${from} to ${to}` };
  }

  if (rawPreset === "today") {
    return { preset: "today", from: today, to: today, label: `Today (${today})` };
  }

  if (rawPreset === "yesterday") {
    const yest = addDaysYmd(today, -1);
    return { preset: "yesterday", from: yest, to: yest, label: `Yesterday (${yest})` };
  }

  if (rawPreset === "this_week") {
    const [yy, mm, dd] = today.split("-").map(Number);
    const utcDay = new Date(Date.UTC(yy ?? 2026, (mm ?? 1) - 1, dd ?? 1)).getUTCDay();
    const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
    const weekStart = addDaysYmd(today, diffToMonday);
    return { preset: "this_week", from: weekStart, to: today, label: `This Week (${weekStart} to ${today})` };
  }

  if (rawPreset === "prev_month") {
    const prevY = m === 1 ? y - 1 : y;
    const prevM = m === 1 ? 12 : m - 1;
    const start = `${prevY}-${String(prevM).padStart(2, "0")}-01`;
    const lastDay = new Date(Date.UTC(prevY, prevM, 0)).getUTCDate();
    const end = `${prevY}-${String(prevM).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    return { preset: "prev_month", from: start, to: end, label: `Previous Month (${start} to ${end})` };
  }

  if (rawPreset === "fy") {
    const fyStartYear = m >= 4 ? y : y - 1;
    const start = `${fyStartYear}-04-01`;
    const end = `${fyStartYear + 1}-03-31`;
    return {
      preset: "fy",
      from: start,
      to: end,
      label: `FY ${fyStartYear}-${String(fyStartYear + 1).slice(-2)}`,
    };
  }

  const monthStart = `${y}-${String(m).padStart(2, "0")}-01`;
  return {
    preset: "this_month",
    from: monthStart,
    to: today,
    label: `This Month (${monthStart} to ${today})`,
  };
}

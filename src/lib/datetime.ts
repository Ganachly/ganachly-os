export const IST_TIMEZONE = "Asia/Kolkata";

function toDate(input: Date | string | number): Date {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid date value.");
  }
  return d;
}

const IST_DATE_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const IST_TIME_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const IST_DATETIME_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const IST_YMD_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: IST_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatISTDate(input: Date | string | number): string {
  return IST_DATE_FORMATTER.format(toDate(input));
}

export function formatISTTime(input: Date | string | number): string {
  return IST_TIME_FORMATTER.format(toDate(input));
}

export function formatISTDateTime(input: Date | string | number): string {
  return IST_DATETIME_FORMATTER.format(toDate(input));
}

export interface IndianFinancialYear {
  startYear: number;
  endYear: number;
  label: string;
  startDateISO: string;
  endDateISO: string;
}

/**
 * Returns the Indian Financial Year (1 April – 31 March) in Asia/Kolkata.
 * Example: 2026-12-24 -> FY 2026-27 (2026-04-01 to 2027-03-31).
 */
export function getIndianFinancialYear(
  input: Date | string | number = new Date()
): IndianFinancialYear {
  const ymd = IST_YMD_FORMATTER.format(toDate(input));
  const [yearStr, monthStr] = ymd.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);

  const startYear = month >= 4 ? year : year - 1;
  const endYear = startYear + 1;
  const endShort = String(endYear).slice(-2);

  return {
    startYear,
    endYear,
    label: `FY ${startYear}-${endShort}`,
    startDateISO: `${startYear}-04-01`,
    endDateISO: `${endYear}-03-31`,
  };
}

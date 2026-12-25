/**
 * Shared CSV / Excel-compatible CSV export helpers with formula-injection protection.
 */

const FORMULA_PREFIXES = new Set(["=", "+", "-", "@", "\t", "\r"]);

export function sanitizeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const needsFormulaEscape =
    raw.length > 0 && FORMULA_PREFIXES.has(raw[0]!);
  const safe = needsFormulaEscape ? `'${raw}` : raw;

  if (
    safe.includes(",") ||
    safe.includes('"') ||
    safe.includes("\n") ||
    safe.includes("\r")
  ) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsvDocument(
  headers: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<unknown>>,
  opts?: { bom?: boolean }
): string {
  const lines = [
    headers.map(sanitizeCsvCell).join(","),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(",")),
  ];
  const body = lines.join("\r\n");
  return opts?.bom ? `\uFEFF${body}` : body;
}

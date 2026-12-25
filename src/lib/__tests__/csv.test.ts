import { describe, expect, it } from "vitest";
import { buildCsvDocument, sanitizeCsvCell } from "../csv";

describe("csv helpers", () => {
  it("neutralizes spreadsheet formula injection prefixes", () => {
    expect(sanitizeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(sanitizeCsvCell("+cmd|'/C calc'!A0")).toBe("'+cmd|'/C calc'!A0");
    expect(sanitizeCsvCell("-10+20")).toBe("'-10+20");
    expect(sanitizeCsvCell("@HYPERLINK()")).toBe("'@HYPERLINK()");
  });

  it("quotes cells containing commas, quotes, or newlines", () => {
    expect(sanitizeCsvCell('Brownie, "Eggless"')).toBe('"Brownie, ""Eggless"""');
    expect(sanitizeCsvCell("Line1\nLine2")).toBe('"Line1\nLine2"');
  });

  it("prepends UTF-8 BOM when bom option is true for Excel compatibility", () => {
    const csv = buildCsvDocument(["Name", "Amount"], [["Ganachly", "100.00"]], { bom: true });
    expect(csv.startsWith("\uFEFFName,Amount\r\nGanachly,100.00")).toBe(true);
  });
});

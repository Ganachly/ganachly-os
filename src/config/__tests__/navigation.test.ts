import { describe, expect, it } from "vitest";
import {
  NAV_ITEMS,
  resolveBreadcrumbs,
  searchNavigation,
} from "@/config/navigation";

describe("navigation config & breadcrumbs", () => {
  it("includes all 21 top-level ERP sections", () => {
    expect(NAV_ITEMS.length).toBe(21);
  });

  it("resolves nested breadcrumbs accurately", () => {
    const crumbs = resolveBreadcrumbs("/gst/gstr1");
    expect(crumbs).toEqual([
      { label: "GST", href: "/gst" },
      { label: "GSTR-1 Working", href: "/gst/gstr1" },
    ]);
  });

  it("searches navigation entries case-insensitively", () => {
    const results = searchNavigation("brownie");
    expect(Array.isArray(results)).toBe(true);

    const gstResults = searchNavigation("gstr-1");
    expect(gstResults.some((r) => r.href === "/gst/gstr1")).toBe(true);
  });
});

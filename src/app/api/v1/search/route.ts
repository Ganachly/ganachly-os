import { NextResponse } from "next/server";
import { z } from "zod";
import { NAV_ITEMS, searchNavigation, type SearchEntry } from "@/config/navigation";
import { requireApiAuth } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toSafeClientError, AppError } from "@/lib/errors";

const querySchema = z.object({
  q: z.string().max(120).optional().default(""),
});

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  try {
    const ctx = await requireApiAuth();
    const url = new URL(request.url);
    const parsed = querySchema.safeParse({
      q: url.searchParams.get("q") ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Search query must be 120 characters or fewer.",
            requestId,
          },
        },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const allowedTitles = new Set(
      NAV_ITEMS.filter(
        (item) =>
          item.id === "dashboard" || ctx.permissions.includes(item.permission)
      ).map((item) => item.title)
    );

    const navResults = searchNavigation(parsed.data.q, 40)
      .filter((entry) => allowedTitles.has(entry.module))
      .slice(0, 10);

    const q = parsed.data.q.trim();
    const recordResults: SearchEntry[] = [];

    const canSearchRecords =
      ctx.permissions.includes("products.view") ||
      ctx.permissions.includes("customers.view") ||
      ctx.permissions.includes("orders.view") ||
      ctx.permissions.includes("pos.view") ||
      ctx.permissions.includes("inventory.view") ||
      ctx.permissions.includes("recipes.view") ||
      ctx.permissions.includes("purchases.view") ||
      ctx.permissions.includes("finance.view") ||
      ctx.permissions.includes("events.view") ||
      ctx.permissions.includes("employees.view") ||
      ctx.permissions.includes("assets.view") ||
      ctx.permissions.includes("marketing.view") ||
      ctx.permissions.includes("documents.view");

    if (q.length >= 2 && canSearchRecords) {
      try {
        const supabase = await createServerSupabaseClient();
        const queries: Promise<void>[] = [];

        if (ctx.permissions.includes("products.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("products")
                .select("id, name, sku")
                .eq("business_id", ctx.businessId)
                .or(`name.ilike.%${q}%,sku.ilike.%${q}%`)
                .limit(4)
            ).then(({ data }) => {
              for (const p of data ?? []) {
                recordResults.push({
                  id: `product:${p.id}`,
                  title: p.name,
                  description: `Product · SKU ${p.sku}`,
                  href: `/products/${p.id}`,
                  module: "Products",
                  phase: 3,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("customers.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("customers")
                .select("id, full_name, phone, customer_code")
                .eq("business_id", ctx.businessId)
                .or(`full_name.ilike.%${q}%,phone.ilike.%${q}%,customer_code.ilike.%${q}%`)
                .limit(4)
            ).then(({ data }) => {
              for (const c of data ?? []) {
                recordResults.push({
                  id: `customer:${c.id}`,
                  title: c.full_name,
                  description: `Customer · ${c.phone ?? c.customer_code}`,
                  href: `/customers/${c.id}`,
                  module: "Customers",
                  phase: 3,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("orders.view") || ctx.permissions.includes("pos.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("orders")
                .select("id, order_number, customer_name_snapshot, order_status")
                .eq("business_id", ctx.businessId)
                .or(`order_number.ilike.%${q}%,customer_name_snapshot.ilike.%${q}%`)
                .limit(4)
            ).then(({ data }) => {
              for (const o of data ?? []) {
                recordResults.push({
                  id: `order:${o.id}`,
                  title: o.order_number,
                  description: `Order · ${o.customer_name_snapshot} (${o.order_status})`,
                  href: `/orders/${o.id}`,
                  module: "Orders",
                  phase: 3,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("inventory.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("inventory_items")
                .select("id, name, sku, item_type")
                .eq("business_id", ctx.businessId)
                .or(`name.ilike.%${q}%,sku.ilike.%${q}%`)
                .limit(4)
            ).then(({ data }) => {
              for (const it of data ?? []) {
                recordResults.push({
                  id: `inventory:${it.id}`,
                  title: it.name,
                  description: `Inventory · SKU ${it.sku} (${it.item_type.replace(/_/g, " ")})`,
                  href: `/inventory/items`,
                  module: "Inventory",
                  phase: 4,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("recipes.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("recipes")
                .select("id, name, code")
                .eq("business_id", ctx.businessId)
                .or(`name.ilike.%${q}%,code.ilike.%${q}%`)
                .limit(4)
            ).then(({ data }) => {
              for (const r of data ?? []) {
                recordResults.push({
                  id: `recipe:${r.id}`,
                  title: r.name,
                  description: `Recipe · ${r.code}`,
                  href: `/recipes/${r.id}`,
                  module: "Recipes",
                  phase: 4,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("purchases.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("suppliers")
                .select("id, name, supplier_code")
                .eq("business_id", ctx.businessId)
                .or(`name.ilike.%${q}%,supplier_code.ilike.%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const s of data ?? []) {
                recordResults.push({
                  id: `supplier:${s.id}`,
                  title: s.name,
                  description: `Supplier · ${s.supplier_code}`,
                  href: `/purchases/suppliers`,
                  module: "Purchases",
                  phase: 5,
                });
              }
            }),
            Promise.resolve(
              supabase
                .from("purchase_orders")
                .select("id, po_number, status")
                .eq("business_id", ctx.businessId)
                .ilike("po_number", `%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const po of data ?? []) {
                recordResults.push({
                  id: `po:${po.id}`,
                  title: po.po_number,
                  description: `Purchase Order · ${po.status}`,
                  href: `/purchases/orders`,
                  module: "Purchases",
                  phase: 5,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("finance.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("expenses")
                .select("id, expense_number, vendor_name, total_amount")
                .eq("business_id", ctx.businessId)
                .or(`expense_number.ilike.%${q}%,vendor_name.ilike.%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const e of data ?? []) {
                recordResults.push({
                  id: `expense:${e.id}`,
                  title: e.expense_number,
                  description: `Expense · ${e.vendor_name || "General"} (₹${e.total_amount})`,
                  href: `/finance/expenses`,
                  module: "Finance",
                  phase: 5,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("events.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("events")
                .select("id, event_code, name, status")
                .eq("business_id", ctx.businessId)
                .or(`name.ilike.%${q}%,event_code.ilike.%${q}%,venue.ilike.%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const ev of data ?? []) {
                recordResults.push({
                  id: `event:${ev.id}`,
                  title: ev.name,
                  description: `Event · ${ev.event_code} (${ev.status})`,
                  href: `/events/${ev.id}`,
                  module: "Events",
                  phase: 6,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("employees.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("employees")
                .select("id, employee_code, full_name, role_title")
                .eq("business_id", ctx.businessId)
                .or(`full_name.ilike.%${q}%,employee_code.ilike.%${q}%,role_title.ilike.%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const emp of data ?? []) {
                recordResults.push({
                  id: `employee:${emp.id}`,
                  title: emp.full_name,
                  description: `Employee · ${emp.employee_code} (${emp.role_title})`,
                  href: `/employees/${emp.id}`,
                  module: "Employees",
                  phase: 6,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("assets.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("assets")
                .select("id, asset_code, name, asset_category")
                .eq("business_id", ctx.businessId)
                .or(`name.ilike.%${q}%,asset_code.ilike.%${q}%,brand_model.ilike.%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const ast of data ?? []) {
                recordResults.push({
                  id: `asset:${ast.id}`,
                  title: ast.name,
                  description: `Asset · ${ast.asset_code} (${ast.asset_category.replace(/_/g, " ")})`,
                  href: `/assets/${ast.id}`,
                  module: "Assets",
                  phase: 6,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("marketing.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("campaigns")
                .select("id, campaign_code, name, status")
                .eq("business_id", ctx.businessId)
                .or(`name.ilike.%${q}%,campaign_code.ilike.%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const c of data ?? []) {
                recordResults.push({
                  id: `campaign:${c.id}`,
                  title: c.name,
                  description: `Campaign · ${c.campaign_code} (${c.status})`,
                  href: `/marketing/campaigns`,
                  module: "Marketing",
                  phase: 7,
                });
              }
            }),
            Promise.resolve(
              supabase
                .from("coupons")
                .select("id, code, discount_type, discount_value")
                .eq("business_id", ctx.businessId)
                .ilike("code", `%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const cp of data ?? []) {
                recordResults.push({
                  id: `coupon:${cp.id}`,
                  title: cp.code,
                  description: `Coupon · ${cp.discount_type} ${cp.discount_value}`,
                  href: `/marketing/coupons`,
                  module: "Marketing",
                  phase: 7,
                });
              }
            })
          );
        }

        if (ctx.permissions.includes("documents.view")) {
          queries.push(
            Promise.resolve(
              supabase
                .from("documents")
                .select("id, title, document_category")
                .eq("business_id", ctx.businessId)
                .is("archived_at", null)
                .or(`title.ilike.%${q}%,file_name.ilike.%${q}%`)
                .limit(3)
            ).then(({ data }) => {
              for (const d of data ?? []) {
                recordResults.push({
                  id: `document:${d.id}`,
                  title: d.title,
                  description: `Document · ${d.document_category.replace(/_/g, " ")}`,
                  href: `/documents`,
                  module: "Documents",
                  phase: 7,
                });
              }
            })
          );
        }

        await Promise.all(queries);
      } catch {
        // Degrade gracefully to navigation-only search if DB search is temporarily unavailable.
      }
    }

    return NextResponse.json(
      {
        query: parsed.data.q,
        results: [...recordResults, ...navResults].slice(0, 15),
        scope: q.length >= 2 ? "navigation+records" : "navigation",
        requestId,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "x-request-id": requestId,
        },
      }
    );
  } catch (err) {
    const status = err instanceof AppError ? err.statusCode : 500;
    return NextResponse.json(
      { error: toSafeClientError(err, requestId) },
      { status, headers: { "x-request-id": requestId } }
    );
  }
}

import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { ExpensesClient, listExpenseCategories, listExpenses } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceExpensesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const [expenses, categories] = await Promise.all([
    listExpenses(ctx.businessId),
    listExpenseCategories(ctx.businessId),
  ]);
  const todayIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Expense Register</h1>
        <p className="text-sm text-[#4A281C]/70">
          Records operating expenses with GST/ITC tagging and automatically posts balanced journal entries.
        </p>
      </div>
      <ExpensesClient
        expenses={expenses}
        categories={categories}
        canManage={
          userHasPermission(ctx, "finance.manage_expenses") ||
          userHasPermission(ctx, "finance.post_journal")
        }
        todayIso={todayIso}
      />
    </div>
  );
}

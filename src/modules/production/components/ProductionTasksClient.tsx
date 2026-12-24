"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { updateProductionTaskStatusAction } from "../actions";
import type { ProductionTaskRow, ProductionTaskStatus } from "../types";

interface Props {
  tasks: ProductionTaskRow[];
  canExecute: boolean;
}

export function ProductionTasksClient({ tasks, canExecute }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function setStatus(taskId: string, status: ProductionTaskStatus) {
    startTransition(async () => {
      const res = await updateProductionTaskStatusAction({ taskId, status });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Task marked ${status.replace(/_/g, " ")}.`);
      router.refresh();
    });
  }

  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-[#4A281C]/15 bg-white p-10 text-center text-sm text-[#4A281C]/60">
        No kitchen tasks yet. Tasks are generated automatically when you schedule a production batch.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
          <tr>
            <th className="px-4 py-3">Batch / Recipe</th>
            <th className="px-4 py-3">Task</th>
            <th className="px-4 py-3">Stage</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Update</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#4A281C]/10">
          {tasks.map((t) => (
            <tr key={t.id}>
              <td className="px-4 py-3">
                <div className="font-mono text-xs font-semibold text-[#4A281C]">{t.batchNumber}</div>
                <div className="text-xs text-[#4A281C]/65">{t.recipeName}</div>
              </td>
              <td className="px-4 py-3 font-medium text-[#4A281C]">{t.title}</td>
              <td className="px-4 py-3">
                <Badge variant="outline" className="capitalize">{t.stage}</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge
                  className={
                    t.status === "completed"
                      ? "bg-emerald-100 text-emerald-800"
                      : t.status === "in_progress"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-700"
                  }
                >
                  {t.status.replace(/_/g, " ")}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right">
                {canExecute && t.status !== "completed" && (
                  <div className="flex justify-end gap-1.5">
                    {t.status === "pending" && (
                      <Button size="sm" variant="outline" disabled={isPending} onClick={() => setStatus(t.id, "in_progress")}>
                        <Clock className="mr-1 h-3.5 w-3.5" />
                        Start
                      </Button>
                    )}
                    <Button size="sm" className="bg-emerald-700 text-white hover:bg-emerald-800" disabled={isPending} onClick={() => setStatus(t.id, "completed")}>
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                      Done
                    </Button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

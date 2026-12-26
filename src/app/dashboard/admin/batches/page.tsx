"use client";

import * as React from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Batch } from "@/lib/types";

export default function AdminBatchesPage() {
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [batches, setBatches] = React.useState<Batch[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    setLoading(true);
    const qs = statusFilter === "all" ? "" : `?status=${statusFilter}`;
    apiFetch<{ ok: boolean; batches: Batch[] }>(`/api/admin/batches${qs}`, { auth: true })
      .then((res) => setBatches(res.batches || []))
      .catch((err) => toast.error((err as Error).message || "Could not load batches."))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          All Harvest Batches
        </h1>
        <p className="mt-1 text-sm text-muted">
          Read-only platform-wide view of every harvest batch across all cooperatives.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "open", "dispatched", "delivered", "cancelled"].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
              statusFilter === s
                ? "bg-[#0f172a] text-white dark:bg-sky-500 dark:text-[#082f49]"
                : "border border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Batch</th>
                  <th className="px-5 py-3">Operator</th>
                  <th className="px-5 py-3">Crop</th>
                  <th className="px-5 py-3">Harvest Date</th>
                  <th className="px-5 py-3">Sold / Total</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {batches.map((b) => (
                  <tr key={b._id} className="hover:bg-surface-muted/25">
                    <td className="px-5 py-3.5 font-medium text-foreground">{b.title}</td>
                    <td className="px-5 py-3.5 text-muted">{b.farmName}</td>
                    <td className="px-5 py-3.5 text-muted">{b.cropName}</td>
                    <td className="px-5 py-3.5 text-muted">{formatDate(b.harvestDate)}</td>
                    <td className="px-5 py-3.5 text-foreground">
                      {b.totalKg - b.availableKg} / {b.totalKg} kg
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        status={b.availableKg === 0 && b.status === "open" ? "sold_out" : b.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

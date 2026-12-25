"use client";

import * as React from "react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { MOCK_BATCHES } from "@/lib/mock-data";
import { formatDate } from "@/lib/format";

export default function AdminBatchesPage() {
  const [statusFilter, setStatusFilter] = React.useState("all");
  const filtered =
    statusFilter === "all"
      ? MOCK_BATCHES
      : MOCK_BATCHES.filter((b) => b.status === statusFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">All Harvest Batches</h1>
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
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize ${
              statusFilter === s
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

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
              {filtered.map((b) => (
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
    </div>
  );
}

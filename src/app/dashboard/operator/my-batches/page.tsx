"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import { useAuth } from "@/components/providers/AuthProvider";
import { MOCK_BATCHES } from "@/lib/mock-data";
import { formatBDT, formatDate } from "@/lib/format";
import type { Batch, BatchStatus } from "@/lib/types";

export default function OperatorMyBatchesPage() {
  const { user } = useAuth();
  const [batches, setBatches] = React.useState<Batch[]>(() =>
    MOCK_BATCHES.filter(
      (b) => b.operatorEmail === (user?.email || "barind@sobujbox.com")
    )
  );
  const [cancelTarget, setCancelTarget] = React.useState<Batch | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Batch | null>(null);

  const updateStatus = (id: string, nextStatus: BatchStatus) => {
    setBatches((prev) =>
      prev.map((b) => (b._id === id ? { ...b, status: nextStatus } : b))
    );
    toast.success(`Batch marked as ${nextStatus}. Linked orders updated.`);
  };

  const handleDelete = (id: string) => {
    setBatches((prev) => prev.filter((b) => b._id !== id));
    toast.success("Batch deleted.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">My Batches</h1>
          <p className="mt-1 text-sm text-muted">
            Follow the strict status flow: Open → Dispatched → Delivered, or Cancel if a harvest fails.
          </p>
        </div>
        <Link
          href="/dashboard/operator/add-batch"
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          + Add Batch
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Batch</th>
                <th className="px-5 py-3">Crop</th>
                <th className="px-5 py-3">Harvest</th>
                <th className="px-5 py-3">Sold / Total</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {batches.map((b) => (
                <tr key={b._id} className="hover:bg-surface-muted/25">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={b.image}
                        alt={b.title}
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                      <span className="max-w-[190px] truncate font-medium text-foreground">
                        {b.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-muted">{b.cropName}</td>
                  <td className="px-5 py-3.5 text-muted">{formatDate(b.harvestDate)}</td>
                  <td className="px-5 py-3.5 text-foreground">
                    {b.totalKg - b.availableKg} / {b.totalKg} kg
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-primary">
                    {formatBDT(b.pricePerKg)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge
                      status={b.availableKg === 0 && b.status === "open" ? "sold_out" : b.status}
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                      <Link
                        href={`/dashboard/operator/my-batches/${b._id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Orders
                      </Link>
                      {b.status === "open" && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(b._id, "dispatched")}
                            className="rounded-lg bg-sky-500/15 px-2.5 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-500/25 dark:text-sky-300"
                          >
                            Dispatch
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancelTarget(b)}
                            className="rounded-lg bg-rose-500/12 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(b)}
                            aria-label="Delete batch"
                            className="rounded-lg p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      {b.status === "dispatched" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(b._id, "delivered")}
                          className="rounded-lg bg-teal-500/15 px-2.5 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-500/25 dark:text-teal-300"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel this harvest batch?"
        description="Warning: All confirmed paid orders on this batch will be cancelled and marked Refund Pending."
        confirmLabel="Cancel Batch"
        destructive
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) updateStatus(cancelTarget._id, "cancelled");
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this batch?"
        description="A batch can only be deleted if it has no confirmed orders."
        confirmLabel="Delete"
        destructive
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) handleDelete(deleteTarget._id);
        }}
      />
    </div>
  );
}

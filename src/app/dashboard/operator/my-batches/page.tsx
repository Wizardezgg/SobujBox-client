"use client";

import * as React from "react";
import Link from "next/link";
import { Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import { EmptyState } from "@/components/common/EmptyState";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Batch, BatchStatus } from "@/lib/types";

type StatusFilter = "all" | BatchStatus;

export default function OperatorMyBatchesPage() {
  const [batches, setBatches] = React.useState<Batch[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [cancelTarget, setCancelTarget] = React.useState<Batch | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Batch | null>(null);
  const [editTarget, setEditTarget] = React.useState<Batch | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [editTitle, setEditTitle] = React.useState("");
  const [editDesc, setEditDesc] = React.useState("");
  const [editDate, setEditDate] = React.useState("");
  const [editTotalKg, setEditTotalKg] = React.useState("");
  const [editPrice, setEditPrice] = React.useState("");
  const [editMinOrder, setEditMinOrder] = React.useState("");
  const [editDelivery, setEditDelivery] = React.useState("");

  React.useEffect(() => {
    apiFetch<{ ok: boolean; batches: Batch[] }>("/api/batches/operator/mine", { auth: true })
      .then((res) => setBatches(res.batches || []))
      .catch((err) => toast.error((err as Error).message || "Could not load your batches."))
      .finally(() => setLoading(false));
  }, []);

  const counts = React.useMemo(
    () => ({
      all: batches.length,
      open: batches.filter((b) => b.status === "open").length,
      dispatched: batches.filter((b) => b.status === "dispatched").length,
      delivered: batches.filter((b) => b.status === "delivered").length,
      cancelled: batches.filter((b) => b.status === "cancelled").length,
    }),
    [batches]
  );

  const filteredBatches = React.useMemo(
    () => (statusFilter === "all" ? batches : batches.filter((b) => b.status === statusFilter)),
    [batches, statusFilter]
  );

  const openEditModal = (batch: Batch) => {
    setEditTarget(batch);
    setEditTitle(batch.title);
    setEditDesc(batch.description);
    setEditDate(new Date(batch.harvestDate).toISOString().slice(0, 10));
    setEditTotalKg(String(batch.totalKg));
    setEditPrice(String(batch.pricePerKg));
    setEditMinOrder(String(batch.minOrderKg));
    setEditDelivery(String(batch.deliveryCharge));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    const soldKg = editTarget.totalKg - editTarget.availableKg;
    const nextTotal = Number(editTotalKg);
    if (!Number.isFinite(nextTotal) || nextTotal < soldKg) {
      toast.error(`Total kg cannot be less than already sold (${soldKg} kg).`);
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch<{ ok: boolean; batch: Batch }>(
        `/api/batches/${editTarget._id}`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({
            title: editTitle.trim(),
            description: editDesc.trim(),
            harvestDate: editDate,
            totalKg: nextTotal,
            pricePerKg: Number(editPrice),
            minOrderKg: Number(editMinOrder),
            deliveryCharge: Number(editDelivery),
          }),
        }
      );
      setBatches((prev) => prev.map((b) => (b._id === editTarget._id ? res.batch : b)));
      toast.success("Batch updated!");
      setEditTarget(null);
    } catch (err) {
      toast.error((err as Error).message || "Could not update batch.");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: string, nextStatus: BatchStatus) => {
    try {
      const res = await apiFetch<{ ok: boolean; batch: Batch }>(
        `/api/batches/${id}/status`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      setBatches((prev) => prev.map((b) => (b._id === id ? res.batch : b)));
      toast.success(`Batch marked as ${nextStatus}.`);
    } catch (err) {
      toast.error((err as Error).message || "Could not update status.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/batches/${id}`, { method: "DELETE", auth: true });
      setBatches((prev) => prev.filter((b) => b._id !== id));
      toast.success("Batch deleted.");
    } catch (err) {
      toast.error((err as Error).message || "Could not delete batch.");
    }
  };

  const tabs: Array<{ key: StatusFilter; label: string }> = [
    { key: "all", label: "All" },
    { key: "open", label: "Open" },
    { key: "dispatched", label: "Dispatched" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            My Batches
          </h1>
          <p className="mt-1 text-sm text-muted">
            Edit open batches, move them forward, or cancel a failed harvest.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-surface p-1 shadow-sm">
            {tabs.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#0f172a] text-white dark:bg-sky-500 dark:text-[#082f49]"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                  <span className="tabular-nums opacity-75">{counts[tab.key]}</span>
                </button>
              );
            })}
          </div>

          <Link
            href="/dashboard/operator/add-batch"
            className="rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-[#0f172a] transition-colors hover:bg-orange-400"
          >
            Add a batch
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
      ) : filteredBatches.length === 0 ? (
        <EmptyState
          title="No batches match this filter"
          description={
            statusFilter === "all"
              ? "Create your first harvest batch once your operator account is verified."
              : `You currently have no ${statusFilter} batches.`
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Batch</th>
                  <th className="px-5 py-3">Harvest</th>
                  <th className="px-5 py-3">Sold / total</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBatches.map((b) => {
                  const soldKg = Math.max(0, b.totalKg - b.availableKg);
                  const isSoldOut = b.availableKg === 0 && b.status === "open";

                  return (
                    <tr key={b._id} className="hover:bg-surface-muted/25">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.image}
                            alt={b.title}
                            className="h-12 w-14 shrink-0 rounded-xl border border-border object-cover"
                          />
                          <div className="min-w-0">
                            <p className="max-w-[200px] truncate font-bold text-foreground">
                              {b.title}
                            </p>
                            <p className="text-xs text-muted">{b.cropName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-muted">
                        {formatDate(b.harvestDate)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="tabular-nums text-foreground">
                          <strong className="font-bold">{soldKg}</strong> / {b.totalKg} kg
                        </p>
                        {isSoldOut && (
                          <span className="mt-1 inline-flex rounded-full bg-[#0f172a] px-2.5 py-0.5 text-[10px] font-bold text-white dark:bg-orange-500 dark:text-[#0f172a]">
                            Sold out
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold tabular-nums text-orange-700 dark:text-orange-400">
                        {formatBDT(b.pricePerKg)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex max-w-[330px] flex-wrap items-center gap-2">
                          <Link
                            href={`/dashboard/operator/my-batches/${b._id}`}
                            className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-sky-500"
                          >
                            View orders
                          </Link>

                          {b.status === "open" && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateStatus(b._id, "dispatched")}
                                className="rounded-full bg-[#0f172a] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-[#082f49]"
                              >
                                Mark dispatched
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(b)}
                                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancelTarget(b)}
                                className="px-1.5 py-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(b)}
                                className="inline-flex items-center gap-1 px-1.5 py-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                Delete
                              </button>
                            </>
                          )}

                          {b.status === "dispatched" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(b._id, "delivered")}
                              className="rounded-full bg-[#0f172a] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-[#082f49]"
                            >
                              Mark delivered
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Batch Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setEditTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-lg font-bold text-foreground">Edit Batch</h2>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="Close edit dialog"
                className="rounded-lg p-1 text-muted hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-foreground">Batch Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">Description</label>
                <textarea
                  rows={2}
                  required
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-foreground">Harvest Date</label>
                  <input
                    type="date"
                    required
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground">
                    Total Kg (min {editTarget.totalKg - editTarget.availableKg})
                  </label>
                  <input
                    type="number"
                    required
                    min={Math.max(1, editTarget.totalKg - editTarget.availableKg)}
                    value={editTotalKg}
                    onChange={(e) => setEditTotalKg(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-foreground">Price / kg</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground">Min Order (kg)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editMinOrder}
                    onChange={(e) => setEditMinOrder(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground">Delivery (৳)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editDelivery}
                    onChange={(e) => setEditDelivery(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-orange-500 px-5 py-2 text-xs font-bold text-[#0f172a] hover:bg-orange-400 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

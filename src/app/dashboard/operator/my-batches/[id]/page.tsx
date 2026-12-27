"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Batch, Order } from "@/lib/types";

interface BatchOrdersPayload {
  ok: boolean;
  batch: Batch;
  summary: {
    totalOrders: number;
    totalKgSold: number;
    kgLeft: number;
    revenue: number;
  };
  orders: Order[];
}

export default function OperatorBatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = React.useState<BatchOrdersPayload | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!params?.id) return;
    apiFetch<BatchOrdersPayload>(`/api/batches/${params.id}/orders`, { auth: true })
      .then((res) => setData(res))
      .catch((err) => toast.error((err as Error).message || "Could not load batch orders."))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-surface-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-semibold text-foreground">Batch not found</p>
        <Link
          href="/dashboard/operator/my-batches"
          className="mt-3 inline-flex rounded-full border border-border bg-surface px-5 py-2 text-sm font-semibold text-foreground hover:bg-surface-muted"
        >
          Back to my batches
        </Link>
      </div>
    );
  }

  const failedOrCancelled = data.orders.filter(
    (o) => o.status === "failed" || o.status === "cancelled"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            {data.batch.title}
          </h1>
          <p className="mt-1 text-sm text-muted">The buyer list for this batch.</p>
        </div>

        <Link
          href="/dashboard/operator/my-batches"
          className="rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-[#0f172a] transition-colors hover:bg-orange-400"
        >
          Back to my batches
        </Link>
      </div>

      {/* 4 clean white KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold text-muted">Orders</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-foreground">
            {data.summary.totalOrders}
          </p>
          <p className="mt-1 text-xs text-muted">{failedOrCancelled} failed or cancelled</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold text-muted">Kg sold</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-foreground">
            {data.summary.totalKgSold} kg
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold text-muted">Kg left</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-foreground">
            {data.summary.kgLeft} kg
          </p>
          <p className="mt-1 text-xs text-muted">of {data.batch.totalKg} kg</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold text-muted">Revenue</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-orange-700 dark:text-orange-400">
            {formatBDT(data.summary.revenue)}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Delivery</th>
                <th className="px-5 py-3">Kg</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-muted">
                    No buyer orders placed on this batch yet.
                  </td>
                </tr>
              ) : (
                data.orders.map((o) => (
                  <tr key={o._id} className="hover:bg-surface-muted/25">
                    <td className="px-5 py-4">
                      <p className="font-bold text-foreground">{o.buyerName}</p>
                      <p className="text-xs text-muted">{o.buyerEmail}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-muted">{o.buyerPhone}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">{o.deliveryAddress}</p>
                      <p className="text-xs text-muted">{o.deliveryDistrict}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 tabular-nums text-foreground">
                      {o.quantityKg} kg
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-bold tabular-nums text-foreground">
                      {formatBDT(o.totalAmount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <StatusBadge status={o.paymentStatus} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

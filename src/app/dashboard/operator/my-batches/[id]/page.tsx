"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Package, ShoppingBag, Wallet } from "lucide-react";
import { toast } from "sonner";
import { StatCard } from "@/components/dashboard/StatCard";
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
    apiFetch<BatchOrdersPayload>(`/api/batches/${params?.id}/orders`, { auth: true })
      .then((res) => setData(res))
      .catch((err) => toast.error((err as Error).message || "Could not load batch orders."))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />;
  }

  if (!data) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-semibold text-foreground">Batch not found</p>
        <Link
          href="/dashboard/operator/my-batches"
          className="mt-2 inline-block text-sm text-sky-600 hover:underline"
        >
          Back to My Batches
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-sky-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Batches
      </Link>

      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          {data.batch.title}
        </h1>
        <p className="mt-1 text-sm text-muted">Buyer delivery list &amp; batch revenue summary</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={data.summary.totalOrders} icon={ShoppingBag} />
        <StatCard label="Kg Sold" value={`${data.summary.totalKgSold} kg`} icon={Package} />
        <StatCard label="Kg Left" value={`${data.summary.kgLeft} kg`} icon={Package} />
        <StatCard label="Revenue" value={formatBDT(data.summary.revenue)} icon={Wallet} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Delivery</th>
                <th className="px-5 py-3">Qty</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-5 py-3.5 font-medium text-foreground">{o.buyerName}</td>
                  <td className="px-5 py-3.5 text-muted">{o.buyerPhone}</td>
                  <td className="px-5 py-3.5 text-muted">
                    {o.deliveryDistrict} — {o.deliveryAddress}
                  </td>
                  <td className="px-5 py-3.5 text-foreground">{o.quantityKg} kg</td>
                  <td className="px-5 py-3.5 font-semibold text-orange-600 dark:text-orange-400">
                    {formatBDT(o.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={o.paymentStatus} />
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

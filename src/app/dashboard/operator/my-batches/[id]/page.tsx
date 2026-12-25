"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Package, ShoppingBag, Wallet } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { MOCK_BATCHES, MOCK_ORDERS } from "@/lib/mock-data";
import { formatBDT } from "@/lib/format";

export default function OperatorBatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const batch = MOCK_BATCHES.find((b) => b._id === params?.id);
  const orders = MOCK_ORDERS.filter((o) => o.batchId === params?.id);

  if (!batch) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-semibold text-foreground">Batch not found</p>
        <Link href="/dashboard/operator/my-batches" className="mt-2 inline-block text-sm text-primary hover:underline">
          Back to My Batches
        </Link>
      </div>
    );
  }

  const soldKg = batch.totalKg - batch.availableKg;
  const revenue = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Batches
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{batch.title}</h1>
        <p className="mt-1 text-sm text-muted">Buyer delivery list & batch revenue summary</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={orders.length} icon={ShoppingBag} />
        <StatCard label="Kg Sold" value={`${soldKg} kg`} icon={Package} />
        <StatCard label="Kg Left" value={`${batch.availableKg} kg`} icon={Package} />
        <StatCard label="Revenue" value={formatBDT(revenue)} icon={Wallet} />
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
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-5 py-3.5 font-medium text-foreground">{o.buyerName}</td>
                  <td className="px-5 py-3.5 text-muted">{o.buyerPhone}</td>
                  <td className="px-5 py-3.5 text-muted">
                    {o.deliveryDistrict} — {o.deliveryAddress}
                  </td>
                  <td className="px-5 py-3.5 text-foreground">{o.quantityKg} kg</td>
                  <td className="px-5 py-3.5 font-semibold text-foreground">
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

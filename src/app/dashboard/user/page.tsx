"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Package, ShoppingBag, Truck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function UserDashboardPage() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    apiFetch<{ ok: boolean; orders: Order[] }>("/api/orders/my", { auth: true })
      .then((res) => setOrders(res.orders || []))
      .catch((err) => toast.error((err as Error).message || "Could not load orders."))
      .finally(() => setLoading(false));
  }, []);

  const activeOrders = orders.filter(
    (o) => o.status === "confirmed" || o.status === "dispatched"
  );
  const totalKg = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.quantityKg, 0);
  const totalSpent = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          Buyer Overview
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track your upcoming harvests, active pre-orders, and total seasonal spending.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={orders.length} icon={ShoppingBag} />
        <StatCard label="Active Orders" value={activeOrders.length} icon={Truck} />
        <StatCard label="Total Kg Purchased" value={`${totalKg} kg`} icon={Package} />
        <StatCard label="Total Spent" value={formatBDT(totalSpent)} icon={Wallet} />
      </div>

      <div className="rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Pre-Orders</h2>
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-1 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-muted">Loading orders...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-6 py-3">Batch</th>
                  <th className="px-6 py-3">Harvest Date</th>
                  <th className="px-6 py-3">Qty</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order._id} className="hover:bg-surface-muted/30">
                    <td className="px-6 py-3.5 font-medium text-foreground">{order.batchTitle}</td>
                    <td className="px-6 py-3.5 text-muted">{formatDate(order.harvestDate)}</td>
                    <td className="px-6 py-3.5 text-foreground">{order.quantityKg} kg</td>
                    <td className="px-6 py-3.5 font-semibold text-orange-600 dark:text-orange-400">
                      {formatBDT(order.totalAmount)}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { AlertTriangle, Package, Plus, Sprout, Store, Wallet } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { MOCK_BATCHES, MOCK_PAYMENTS } from "@/lib/mock-data";
import { formatBDT, formatDate } from "@/lib/format";

export default function OperatorDashboardPage() {
  const { user } = useAuth();
  const opEmail = user?.email || "barind@sobujbox.com";
  const myBatches = MOCK_BATCHES.filter((b) => b.operatorEmail === opEmail);
  const openBatches = myBatches.filter((b) => b.status === "open");
  const totalKgSold = myBatches.reduce(
    (sum, b) => sum + Math.max(0, b.totalKg - b.availableKg),
    0
  );
  const totalRevenue = MOCK_PAYMENTS.filter(
    (p) => p.operatorEmail === opEmail && p.status === "VALID"
  ).reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Operator Overview
          </h1>
          <p className="mt-1 text-sm text-muted">
            {user?.farmName || "Your Cooperative"} · Harvest performance & orders
          </p>
        </div>

        {user?.isVerified && (
          <Link
            href="/dashboard/operator/add-batch"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            Add New Batch
          </Link>
        )}
      </div>

      {!user?.isVerified && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-semibold">Account Pending Verification</p>
            <p className="mt-0.5 opacity-90">
              Your account is waiting for admin verification. You can create batches after you
              are verified.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Batches" value={myBatches.length} icon={Sprout} />
        <StatCard label="Open Batches" value={openBatches.length} icon={Store} />
        <StatCard label="Total Kg Sold" value={`${totalKgSold.toLocaleString()} kg`} icon={Package} />
        <StatCard label="Total Revenue" value={formatBDT(totalRevenue)} icon={Wallet} />
      </div>

      <div className="rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Your Recent Batches</h2>
          <Link
            href="/dashboard/operator/my-batches"
            className="text-sm font-medium text-primary hover:underline"
          >
            Manage all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-6 py-3">Batch</th>
                <th className="px-6 py-3">Harvest Date</th>
                <th className="px-6 py-3">Sold / Total</th>
                <th className="px-6 py-3">Price / kg</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {myBatches.slice(0, 5).map((b) => (
                <tr key={b._id} className="hover:bg-surface-muted/25">
                  <td className="px-6 py-3.5 font-medium text-foreground">{b.title}</td>
                  <td className="px-6 py-3.5 text-muted">{formatDate(b.harvestDate)}</td>
                  <td className="px-6 py-3.5 text-foreground">
                    {b.totalKg - b.availableKg} / {b.totalKg} kg
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-primary">
                    {formatBDT(b.pricePerKg)}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={b.availableKg === 0 && b.status === "open" ? "sold_out" : b.status} />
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

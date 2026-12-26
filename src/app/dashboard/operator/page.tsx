"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Package, Plus, Sprout, Store, Wallet } from "lucide-react";
import { toast } from "sonner";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Batch } from "@/lib/types";

interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
}

export default function OperatorDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = React.useState<OperatorStats>({
    totalBatches: 0,
    openBatches: 0,
    totalKgSold: 0,
    totalRevenue: 0,
  });
  const [batches, setBatches] = React.useState<Batch[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    Promise.all([
      apiFetch<{ ok: boolean; stats: OperatorStats }>("/api/operator/stats", { auth: true }),
      apiFetch<{ ok: boolean; batches: Batch[] }>("/api/batches/operator/mine", { auth: true }),
    ])
      .then(([sRes, bRes]) => {
        setStats(sRes.stats);
        setBatches(bRes.batches || []);
      })
      .catch((err) => toast.error((err as Error).message || "Could not load operator overview."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            Operator Overview
          </h1>
          <p className="mt-1 text-sm text-muted">
            {user?.farmName || "Your Cooperative"} · Harvest performance &amp; orders
          </p>
        </div>

        {user?.isVerified && (
          <Link
            href="/dashboard/operator/add-batch"
            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400"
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
        <StatCard label="Total Batches" value={stats.totalBatches} icon={Sprout} />
        <StatCard label="Open Batches" value={stats.openBatches} icon={Store} />
        <StatCard
          label="Total Kg Sold"
          value={`${stats.totalKgSold.toLocaleString()} kg`}
          icon={Package}
        />
        <StatCard label="Total Revenue" value={formatBDT(stats.totalRevenue)} icon={Wallet} />
      </div>

      <div className="rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Your Recent Batches</h2>
          <Link
            href="/dashboard/operator/my-batches"
            className="text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
          >
            Manage all
          </Link>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-muted">Loading batches...</div>
        ) : (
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
                {batches.slice(0, 6).map((b) => (
                  <tr key={b._id} className="hover:bg-surface-muted/25">
                    <td className="px-6 py-3.5 font-medium text-foreground">{b.title}</td>
                    <td className="px-6 py-3.5 text-muted">{formatDate(b.harvestDate)}</td>
                    <td className="px-6 py-3.5 text-foreground">
                      {b.totalKg - b.availableKg} / {b.totalKg} kg
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-orange-600 dark:text-orange-400">
                      {formatBDT(b.pricePerKg)}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge
                        status={b.availableKg === 0 && b.status === "open" ? "sold_out" : b.status}
                      />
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

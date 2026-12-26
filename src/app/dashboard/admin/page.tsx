"use client";

import * as React from "react";
import { Sprout, Store, Users, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { StatCard } from "@/components/dashboard/StatCard";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";

interface AdminStats {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  revenueByCategory: { category: string; revenue: number }[];
}

export default function AdminDashboardPage() {
  const [stats, setStats] = React.useState<AdminStats>({
    totalUsers: 0,
    totalOperators: 0,
    pendingOperators: 0,
    totalBatches: 0,
    totalRevenue: 0,
    revenueByCategory: [],
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    apiFetch<{ ok: boolean; stats: AdminStats }>("/api/admin/stats", { auth: true })
      .then((res) => setStats(res.stats))
      .catch((err) => toast.error((err as Error).message || "Could not load admin analytics."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          Admin Overview Analytics
        </h1>
        <p className="mt-1 text-sm text-muted">
          Platform-wide metrics aggregated across users, crops, batches, and verified payments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard
          label="Operators"
          value={stats.totalOperators}
          hint={`${stats.pendingOperators} awaiting verification`}
          icon={Store}
        />
        <StatCard label="Total Batches" value={stats.totalBatches} icon={Sprout} />
        <StatCard label="Valid Revenue" value={formatBDT(stats.totalRevenue)} icon={Wallet} />
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Revenue by Crop Category (BDT)
            </h2>
            <p className="text-xs text-muted">
              Live MongoDB aggregation pipeline ($match → $lookup → $group → $sum).
            </p>
          </div>
          <span className="rounded-full bg-sky-500/12 px-3 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300">
            Live DB
          </span>
        </div>

        {loading ? (
          <div className="h-[320px] animate-pulse rounded-xl bg-surface-muted" />
        ) : stats.revenueByCategory.length === 0 ? (
          <div className="flex h-[260px] items-center justify-center text-sm text-muted">
            No valid payment data yet.
          </div>
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.revenueByCategory}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `৳${v}`}
                />
                <Tooltip
                  formatter={(value) => [formatBDT(Number(value)), "Revenue"]}
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                  }}
                />
                <Bar dataKey="revenue" fill="#0ea5e9" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

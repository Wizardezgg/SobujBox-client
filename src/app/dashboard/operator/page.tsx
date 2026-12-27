"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Package, Plus, Sprout, Store, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { StatCard } from "@/components/dashboard/StatCard";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Batch } from "@/lib/types";

const PIE_COLORS = ["#0ea5e9", "#f97316", "#0f172a", "#14b8a6", "#6366f1", "#eab308"];

interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
  revenueByCrop?: Array<{ cropName: string; revenue: number }>;
  payments?: Array<{ amount: number; cropName?: string; createdAt: string }>;
}

export default function OperatorDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = React.useState<OperatorStats>({
    totalBatches: 0,
    openBatches: 0,
    totalKgSold: 0,
    totalRevenue: 0,
    revenueByCrop: [],
    payments: [],
  });
  const [batches, setBatches] = React.useState<Batch[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [range, setRange] = React.useState<"daily" | "week" | "month">("month");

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

  const revenueData = React.useMemo(() => {
    const payments = stats.payments || [];
    const now = new Date();
    const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

    if (range === "daily") {
      const buckets: Array<{ key: string; label: string; amount: number; isCurrent: boolean }> = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        buckets.push({
          key,
          label: d.toLocaleString("en-US", { weekday: "short" }),
          amount: 0,
          isCurrent: i === 0,
        });
      }
      payments.forEach((p) => {
        const d = startOfDay(new Date(p.createdAt));
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        const match = buckets.find((b) => b.key === key);
        if (match) match.amount += p.amount;
      });
      return buckets;
    }

    if (range === "week") {
      const buckets: Array<{
        key: string;
        label: string;
        start: number;
        end: number;
        amount: number;
        isCurrent: boolean;
      }> = [];
      const today = startOfDay(now);
      const thisWeekStart = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - today.getDay()
      );
      for (let i = 7; i >= 0; i--) {
        const ws = new Date(
          thisWeekStart.getFullYear(),
          thisWeekStart.getMonth(),
          thisWeekStart.getDate() - i * 7
        );
        const we = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + 7);
        buckets.push({
          key: ws.toISOString(),
          label: ws.toLocaleString("en-US", { month: "short", day: "numeric" }),
          start: ws.getTime(),
          end: we.getTime(),
          amount: 0,
          isCurrent: i === 0,
        });
      }
      payments.forEach((p) => {
        const t = new Date(p.createdAt).getTime();
        const match = buckets.find((b) => t >= b.start && t < b.end);
        if (match) match.amount += p.amount;
      });
      return buckets;
    }

    const buckets: Array<{ key: string; label: string; amount: number; isCurrent: boolean }> = [];
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      buckets.push({
        key,
        label: d.toLocaleString("en-US", { month: "short" }),
        amount: 0,
        isCurrent: i === 0,
      });
    }
    payments.forEach((p) => {
      const d = new Date(p.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const match = buckets.find((b) => b.key === key);
      if (match) match.amount += p.amount;
    });
    return buckets;
  }, [stats.payments, range]);

  const revenueByCrop = stats.revenueByCrop || [];

  const kgSoldPerBatch = React.useMemo(() => {
    const list = batches
      .map((b) => ({
        id: b._id,
        title: b.title,
        sold: Math.max(0, b.totalKg - b.availableKg),
        total: b.totalKg,
      }))
      .filter((b) => b.sold > 0)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);
    const maxSold = list[0]?.sold || 1;
    return list.map((item, idx) => ({
      ...item,
      pct: Math.round((item.sold / maxSold) * 100),
      color: PIE_COLORS[idx % PIE_COLORS.length],
    }));
  }, [batches]);

  return (
    <div className="space-y-6">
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
            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-[#0f172a] transition-colors hover:bg-orange-400"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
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

      {/* Row 1: 4 KPI Cards */}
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

      {/* Row 2: Revenue by Crop + Kg Sold per Batch side-by-side */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-6">
          <h2 className="font-display text-lg font-bold text-foreground">Revenue by crop</h2>
          <p className="text-xs text-muted">Hover a slice to see the exact amount.</p>

          {revenueByCrop.length === 0 ? (
            <div className="flex h-56 items-center justify-center text-sm text-muted">
              No valid payments yet.
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
              <div className="relative h-44 w-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueByCrop}
                      dataKey="revenue"
                      nameKey="cropName"
                      innerRadius={52}
                      outerRadius={76}
                      paddingAngle={2}
                    >
                      {revenueByCrop.map((entry, idx) => (
                        <Cell key={entry.cropName} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => formatBDT(Number(val))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-sm font-extrabold tabular-nums text-foreground">
                    {formatBDT(stats.totalRevenue)}
                  </span>
                  <span className="text-[10px] text-muted">from paid orders</span>
                </div>
              </div>

              <ul className="w-full space-y-2.5 text-xs">
                {revenueByCrop.slice(0, 6).map((item, idx) => {
                  const pct =
                    stats.totalRevenue > 0
                      ? Math.round((item.revenue / stats.totalRevenue) * 100)
                      : 0;
                  return (
                    <li key={item.cropName} className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        <span className="truncate font-medium text-foreground">
                          {item.cropName}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums text-muted">
                        <strong className="text-foreground">{formatBDT(item.revenue)}</strong> ·{" "}
                        {pct}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">Kg sold per batch</h2>
              <p className="text-xs text-muted">Top batches by booked kg</p>
            </div>
            <Link
              href="/dashboard/operator/my-batches"
              className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              Manage batches
            </Link>
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-muted">Loading batches...</p>
          ) : kgSoldPerBatch.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No kg sold yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {kgSoldPerBatch.map((b) => (
                <div key={b.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="truncate text-foreground">{b.title}</span>
                    <span className="shrink-0 tabular-nums text-muted">
                      {b.sold.toLocaleString()} kg
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Row 3: Full-Width Revenue Chart (Daily / Week / Month) */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">Revenue</h2>
            <p className="text-xs text-muted">
              Valid paid orders ({range === "daily" ? "last 7 days" : range === "week" ? "last 8 weeks" : "last 8 months"}). Current period is highlighted in orange.
            </p>
          </div>
          <div className="inline-flex rounded-full border border-border bg-surface-muted p-1">
            {(
              [
                { id: "daily", label: "Daily" },
                { id: "week", label: "Week" },
                { id: "month", label: "Month" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  range === opt.id
                    ? "bg-surface text-foreground shadow-sm"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.45} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => {
                  const n = Number(v);
                  if (n >= 1000) return `৳${Number.isInteger(n / 1000) ? n / 1000 : (n / 1000).toFixed(1)}k`;
                  return `৳${n}`;
                }}
              />
              <Tooltip
                formatter={(value) => [formatBDT(Number(value)), "Revenue"]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={44}>
                {revenueData.map((entry) => (
                  <Cell key={entry.key} fill={entry.isCurrent ? "#f97316" : "#0ea5e9"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

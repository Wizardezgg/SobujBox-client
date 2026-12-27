"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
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
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";

const PIE_COLORS = ["#0ea5e9", "#f97316", "#0f172a", "#14b8a6", "#6366f1", "#eab308"];

const STATUS_META: Array<{ key: Order["status"]; label: string; color: string }> = [
  { key: "confirmed", label: "Confirmed", color: "#f97316" },
  { key: "dispatched", label: "Dispatched", color: "#0ea5e9" },
  { key: "delivered", label: "Delivered", color: "#10b981" },
  { key: "cancelled", label: "Cancelled", color: "#f43f5e" },
  { key: "failed", label: "Failed", color: "#94a3b8" },
  { key: "pending", label: "Pending", color: "#eab308" },
];

export default function UserDashboardPage() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [range, setRange] = React.useState<"daily" | "week" | "month">("month");

  React.useEffect(() => {
    apiFetch<{ ok: boolean; orders: Order[] }>("/api/orders/my", { auth: true })
      .then((res) => setOrders(res.orders || []))
      .catch((err) => {
        const msg = (err as Error).message || "Could not load orders.";
        setError(msg);
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const activeOrders = orders.filter(
    (o) => o.status === "confirmed" || o.status === "dispatched"
  );
  const totalKg = paidOrders.reduce((sum, o) => sum + o.quantityKg, 0);
  const totalSpent = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  // Next upcoming harvest among confirmed/dispatched orders
  const nextHarvest = React.useMemo(() => {
    const now = Date.now();
    const sorted = [...activeOrders].sort(
      (a, b) => new Date(a.harvestDate).getTime() - new Date(b.harvestDate).getTime()
    );
    const upcoming = sorted.find((o) => new Date(o.harvestDate).getTime() >= now - 86400000);
    return upcoming || sorted[0] || null;
  }, [activeOrders]);

  const daysToNextHarvest = React.useMemo(() => {
    if (!nextHarvest) return null;
    const diff = new Date(nextHarvest.harvestDate).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86400000));
  }, [nextHarvest]);

  // Spending chart data grouped by Daily / Week / Month
  const spendingData = React.useMemo(() => {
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
      paidOrders.forEach((o) => {
        const d = startOfDay(new Date(o.createdAt));
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        const match = buckets.find((b) => b.key === key);
        if (match) match.amount += o.totalAmount;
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
      const dayOfWeek = today.getDay();
      const thisWeekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dayOfWeek);
      for (let i = 7; i >= 0; i--) {
        const ws = new Date(thisWeekStart.getFullYear(), thisWeekStart.getMonth(), thisWeekStart.getDate() - i * 7);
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
      paidOrders.forEach((o) => {
        const t = new Date(o.createdAt).getTime();
        const match = buckets.find((b) => t >= b.start && t < b.end);
        if (match) match.amount += o.totalAmount;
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
    paidOrders.forEach((o) => {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const match = buckets.find((b) => b.key === key);
      if (match) match.amount += o.totalAmount;
    });
    return buckets;
  }, [paidOrders, range]);

  // Spending by crop (donut)
  const cropSpending = React.useMemo(() => {
    const map = new Map<string, number>();
    paidOrders.forEach((o) => {
      map.set(o.cropName, (map.get(o.cropName) || 0) + o.totalAmount);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [paidOrders]);

  // Most bought crops by kg
  const topCropsByKg = React.useMemo(() => {
    const map = new Map<string, number>();
    paidOrders.forEach((o) => {
      map.set(o.cropName, (map.get(o.cropName) || 0) + o.quantityKg);
    });
    const list = Array.from(map.entries())
      .map(([name, kg]) => ({ name, kg }))
      .sort((a, b) => b.kg - a.kg)
      .slice(0, 5);
    const maxKg = list[0]?.kg || 1;
    return list.map((item, idx) => ({
      ...item,
      pct: Math.round((item.kg / maxKg) * 100),
      color: PIE_COLORS[idx % PIE_COLORS.length],
    }));
  }, [paidOrders]);

  // Status breakdown
  const statusCounts = React.useMemo(() => {
    return STATUS_META.map((s) => ({
      ...s,
      count: orders.filter((o) => o.status === s.key).length,
    })).filter((s) => s.count > 0);
  }, [orders]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-surface-muted" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />
          ))}
        </div>
        <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-surface lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-surface lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-6 text-sm text-rose-700 dark:text-rose-300">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          Buyer Overview
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track your upcoming harvests, active pre-orders, and total seasonal spending.
        </p>
      </div>

      {/* 4 KPI Cards (4th highlighted in Slate Navy) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold text-muted">Total orders</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-foreground">
            {orders.length}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold text-muted">Active orders</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-foreground">
            {activeOrders.length}
          </p>
          <p className="mt-1 text-xs text-muted">Confirmed or dispatched</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold text-muted">Total kg purchased</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-foreground">
            {totalKg} kg
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold text-muted">Total spent</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-orange-700 dark:text-orange-400">
            {formatBDT(totalSpent)}
          </p>
        </div>
      </div>

      {/* Next Harvest Countdown Card (shown only when an active order exists) */}
      {nextHarvest && (
        <Link
          href="/dashboard/user/orders"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm transition-colors hover:border-sky-500"
        >
          <div className="flex items-center gap-4">
            <img
              src={nextHarvest.image}
              alt={nextHarvest.cropName}
              className="h-14 w-16 shrink-0 rounded-xl border border-border object-cover"
            />
            <div>
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">Next harvest</p>
              <p className="font-display text-lg font-bold text-foreground">
                {nextHarvest.batchTitle}
              </p>
              <p className="text-xs text-muted">
                {nextHarvest.quantityKg} kg from {nextHarvest.farmName}, harvest on{" "}
                {formatDate(nextHarvest.harvestDate)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-500/25 bg-orange-500/10 px-5 py-2.5 text-center">
            <p className="font-display text-2xl font-extrabold tabular-nums text-orange-700 dark:text-orange-300">
              {daysToNextHarvest}
            </p>
            <p className="text-[11px] font-semibold text-muted">
              {daysToNextHarvest === 1 ? "day to go" : "days to go"}
            </p>
          </div>
        </Link>
      )}

      {/* Charts Row: Spending + Spending by Crop */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">Spending</h2>
              <p className="text-xs text-muted">
                Paid pre-orders ({range === "daily" ? "last 7 days" : range === "week" ? "last 8 weeks" : "last 8 months"}). Current period is highlighted in orange.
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

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spendingData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.45} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `৳${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                />
                <Tooltip
                  formatter={(value) => [formatBDT(Number(value)), "Spent"]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={38}>
                  {spendingData.map((entry) => (
                    <Cell key={entry.key} fill={entry.isCurrent ? "#f97316" : "#0ea5e9"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-foreground">Spending by crop</h2>
          <p className="text-xs text-muted">Hover a slice to see the exact amount.</p>

          {cropSpending.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-muted">
              No paid orders yet.
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
              <div className="relative h-44 w-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={cropSpending}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={76}
                      paddingAngle={2}
                    >
                      {cropSpending.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => formatBDT(Number(val))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-sm font-extrabold tabular-nums text-foreground">
                    {formatBDT(totalSpent)}
                  </span>
                  <span className="text-[10px] text-muted">total spent</span>
                </div>
              </div>

              <ul className="w-full space-y-2 text-xs">
                {cropSpending.slice(0, 5).map((item, idx) => {
                  const pct = totalSpent > 0 ? Math.round((item.value / totalSpent) * 100) : 0;
                  return (
                    <li key={item.name} className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        <span className="truncate font-medium text-foreground">{item.name}</span>
                      </span>
                      <span className="shrink-0 tabular-nums text-muted">
                        <strong className="text-foreground">{formatBDT(item.value)}</strong> · {pct}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Bottom Row: Orders by Status + Most Bought Crops | On the Way to You */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-foreground">Orders by status</h2>
            <p className="text-xs text-muted">{orders.length} orders in total</p>

            {orders.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No orders placed yet.</p>
            ) : (
              <>
                <div className="mt-4 flex h-3.5 w-full gap-1 overflow-hidden rounded-full bg-surface-muted">
                  {statusCounts.map((s) => (
                    <div
                      key={s.key}
                      style={{
                        width: `${(s.count / orders.length) * 100}%`,
                        backgroundColor: s.color,
                      }}
                      title={`${s.label}: ${s.count}`}
                    />
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
                  {statusCounts.map((s) => (
                    <div key={s.key} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-muted">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: s.color }}
                        />
                        {s.label}
                      </span>
                      <span className="font-bold tabular-nums text-foreground">{s.count}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-foreground">Most bought crops</h2>
            <p className="text-xs text-muted">By kg, paid orders</p>

            {topCropsByKg.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No paid crop purchases yet.</p>
            ) : (
              <div className="mt-4 space-y-3.5">
                {topCropsByKg.map((crop) => (
                  <div key={crop.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-foreground">{crop.name}</span>
                      <span className="tabular-nums text-muted">{crop.kg} kg</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${crop.pct}%`, backgroundColor: crop.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* On the way to you tracker */}
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-foreground">On the way to you</h2>
            <Link
              href="/dashboard/user/orders"
              className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              All orders
            </Link>
          </div>

          {activeOrders.length === 0 ? (
            <p className="mt-6 text-sm text-muted">
              No active deliveries right now. Pre-ordered harvests will appear here once confirmed.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {activeOrders.slice(0, 5).map((order) => {
                const step = order.status === "dispatched" ? 2 : 1;
                return (
                  <div key={order._id} className="py-4 first:pt-2 last:pb-0">
                    <p className="text-sm font-bold text-foreground">{order.batchTitle}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {order.quantityKg} kg, harvest {formatDate(order.harvestDate)}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      {[1, 2, 3].map((n) => {
                        const done = n < step;
                        const current = n === step;
                        return (
                          <React.Fragment key={n}>
                            <span
                              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                                done
                                  ? "bg-emerald-600 text-white"
                                  : current
                                    ? "bg-[#0f172a] text-white dark:bg-sky-500 dark:text-[#082f49]"
                                    : "border border-border bg-surface-muted text-muted"
                              }`}
                            >
                              {done ? <Check className="h-3.5 w-3.5" /> : n}
                            </span>
                            {n < 3 && (
                              <span
                                className={`h-0.5 w-6 rounded-full ${
                                  n < step ? "bg-emerald-600" : "bg-border"
                                }`}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                      <span className="ml-2 text-xs font-semibold capitalize text-foreground">
                        {order.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom AI Harvest Assistant CTA Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0f172a] px-6 py-6 text-white shadow-sm sm:px-8">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Not sure what to pre-order next?
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Tell the AI Harvest Assistant your kg and budget. It suggests open batches that fit.
          </p>
        </div>
        <Link
          href="/assistant"
          className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-[#0f172a] transition-colors hover:bg-orange-400"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Ask the AI Assistant
        </Link>
      </section>
    </div>
  );
}

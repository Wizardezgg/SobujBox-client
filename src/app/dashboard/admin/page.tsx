"use client";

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
import { StatCard } from "@/components/dashboard/StatCard";
import {
  MOCK_BATCHES,
  MOCK_PAYMENTS,
  MOCK_USERS,
  REVENUE_BY_CATEGORY,
} from "@/lib/mock-data";
import { formatBDT } from "@/lib/format";

export default function AdminDashboardPage() {
  const operators = MOCK_USERS.filter((u) => u.role === "operator");
  const pendingOperators = operators.filter((u) => !u.isVerified).length;
  const totalRevenue = MOCK_PAYMENTS.filter((p) => p.status === "VALID").reduce(
    (sum, p) => sum + p.amount,
    0
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          Admin Overview Analytics
        </h1>
        <p className="mt-1 text-sm text-muted">
          Platform-wide metrics aggregated across users, crops, batches, and verified payments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value={MOCK_USERS.length} icon={Users} />
        <StatCard
          label="Operators"
          value={operators.length}
          hint={`${pendingOperators} awaiting verification`}
          icon={Store}
        />
        <StatCard label="Total Batches" value={MOCK_BATCHES.length} icon={Sprout} />
        <StatCard label="Valid Revenue" value={formatBDT(totalRevenue)} icon={Wallet} />
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground">
            Revenue by Crop Category (BDT)
          </h2>
          <p className="text-xs text-muted">
            Built from MongoDB aggregation pipeline ($match → $group → $sum) on production.
          </p>
        </div>

        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={REVENUE_BY_CATEGORY} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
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
                tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`}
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
              <Bar dataKey="revenue" fill="var(--primary)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

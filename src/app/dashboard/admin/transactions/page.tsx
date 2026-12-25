"use client";

import * as React from "react";
import { Wallet } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { MOCK_PAYMENTS } from "@/lib/mock-data";
import { formatBDT, formatDate } from "@/lib/format";

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = React.useState("all");
  const filtered =
    statusFilter === "all"
      ? MOCK_PAYMENTS
      : MOCK_PAYMENTS.filter((p) => p.status === statusFilter);

  const validRevenue = MOCK_PAYMENTS.filter((p) => p.status === "VALID").reduce(
    (sum, p) => sum + p.amount,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Transactions</h1>
          <p className="mt-1 text-sm text-muted">
            Monitor all SSLCommerz payment attempts across buyers and cooperatives.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-primary/10 px-5 py-3">
          <Wallet className="h-5 w-5 text-primary" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Total Valid Revenue
            </p>
            <p className="font-display text-xl font-bold text-primary">
              {formatBDT(validRevenue)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "VALID", "FAILED", "CANCELLED"].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
              statusFilter === s
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Operator</th>
                <th className="px-5 py-3">Crop</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p) => (
                <tr key={p._id} className="hover:bg-surface-muted/25">
                  <td className="px-5 py-3.5 font-mono text-xs font-medium text-foreground">
                    {p.tranId}
                  </td>
                  <td className="px-5 py-3.5 text-muted">{p.buyerEmail}</td>
                  <td className="px-5 py-3.5 text-muted">{p.operatorEmail}</td>
                  <td className="px-5 py-3.5 text-foreground">{p.cropName}</td>
                  <td className="px-5 py-3.5 text-muted">{p.cardType ?? "—"}</td>
                  <td className="px-5 py-3.5 font-semibold text-foreground">
                    {formatBDT(p.amount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3.5 text-muted">{formatDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

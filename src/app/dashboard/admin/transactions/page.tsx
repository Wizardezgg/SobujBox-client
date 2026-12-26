"use client";

import * as React from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { PaymentRecord } from "@/lib/types";

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [payments, setPayments] = React.useState<PaymentRecord[]>([]);
  const [validRevenue, setValidRevenue] = React.useState(0);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    setLoading(true);
    const qs = statusFilter === "all" ? "" : `?status=${statusFilter}`;
    apiFetch<{ ok: boolean; payments: PaymentRecord[]; totalValidRevenue: number }>(
      `/api/admin/payments${qs}`,
      { auth: true }
    )
      .then((res) => {
        setPayments(res.payments || []);
        setValidRevenue(res.totalValidRevenue || 0);
      })
      .catch((err) => toast.error((err as Error).message || "Could not load transactions."))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          Transactions
        </h1>
        <p className="mt-1 text-sm text-muted">
          Monitor all SSLCommerz payment attempts across buyers and cooperatives.
        </p>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0f172a] p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Total Valid Revenue
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-white">
            {formatBDT(validRevenue)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {["all", "VALID", "FAILED", "CANCELLED"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === s
                  ? "bg-sky-500 text-[#0f172a]"
                  : "bg-slate-800 text-white hover:bg-slate-700"
              }`}
            >
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_10px_28px_rgba(15,23,42,0.05)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/60 text-xs uppercase tracking-wider text-muted">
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
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-surface-muted/25">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-foreground">
                      {p.tranId}
                    </td>
                    <td className="px-5 py-3.5 text-muted">{p.buyerEmail}</td>
                    <td className="px-5 py-3.5 text-muted">{p.operatorEmail}</td>
                    <td className="px-5 py-3.5 text-foreground">{p.cropName}</td>
                    <td className="px-5 py-3.5 text-muted">{p.cardType || "—"}</td>
                    <td className="px-5 py-3.5 font-semibold tabular-nums text-orange-600 dark:text-orange-400">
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
      )}
    </div>
  );
}

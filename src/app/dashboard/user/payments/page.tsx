"use client";

import * as React from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { PaymentRecord } from "@/lib/types";

export default function UserPaymentsPage() {
  const [payments, setPayments] = React.useState<PaymentRecord[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    apiFetch<{ ok: boolean; payments: PaymentRecord[] }>("/api/payments/my", {
      auth: true,
    })
      .then((res) => setPayments(res.payments || []))
      .catch((err) => toast.error((err as Error).message || "Could not load payments."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          Payment History
        </h1>
        <p className="mt-1 text-sm text-muted">
          Every SSLCommerz transaction record linked to your buyer account.
        </p>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Your SSLCommerz transaction history will appear here after placing a pre-order."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Transaction ID</th>
                  <th className="px-5 py-3">Crop</th>
                  <th className="px-5 py-3">Method</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((pay) => (
                  <tr key={pay._id} className="hover:bg-surface-muted/25">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-foreground">
                      {pay.tranId}
                    </td>
                    <td className="px-5 py-3.5 text-foreground">{pay.cropName}</td>
                    <td className="px-5 py-3.5 text-muted">{pay.cardType || "—"}</td>
                    <td className="px-5 py-3.5 font-semibold text-foreground">
                      {formatBDT(pay.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={pay.status} />
                    </td>
                    <td className="px-5 py-3.5 text-muted">{formatDate(pay.createdAt)}</td>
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

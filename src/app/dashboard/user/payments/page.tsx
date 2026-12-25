"use client";

import { StatusBadge } from "@/components/common/StatusBadge";
import { MOCK_PAYMENTS } from "@/lib/mock-data";
import { formatBDT, formatDate } from "@/lib/format";

export default function UserPaymentsPage() {
  const payments = MOCK_PAYMENTS.filter((p) => p.buyerEmail === "buyer@sobujbox.com");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Payment History</h1>
        <p className="mt-1 text-sm text-muted">
          Every SSLCommerz transaction record linked to your buyer account.
        </p>
      </div>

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
                  <td className="px-5 py-3.5 text-muted">{pay.cardType ?? "—"}</td>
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
    </div>
  );
}

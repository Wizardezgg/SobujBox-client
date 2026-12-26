"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Order } from "@/lib/types";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") ?? "";
  const statusParam = searchParams.get("status");

  const [order, setOrder] = React.useState<Order | null>(null);
  const [loading, setLoading] = React.useState(Boolean(tranId));

  React.useEffect(() => {
    if (!tranId) {
      setLoading(false);
      return;
    }
    apiFetch<{ ok: boolean; order: Order }>(
      `/api/payment/order/${encodeURIComponent(tranId)}`,
      { auth: true }
    )
      .then((res) => setOrder(res.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [tranId]);

  const isRefundPending =
    statusParam === "refund_pending" || order?.paymentStatus === "refund_pending";

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-surface-muted/70 px-4 py-16">
      <article className="w-full max-w-lg space-y-6 rounded-3xl border border-border bg-surface p-8 shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-between">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
              isRefundPending
                ? "bg-orange-500/15 text-orange-700 dark:text-orange-300"
                : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {isRefundPending ? (
              <AlertTriangle className="h-6 w-6" />
            ) : (
              <CheckCircle2 className="h-6 w-6" />
            )}
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isRefundPending
                ? "bg-orange-500/15 text-orange-700 dark:text-orange-300"
                : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {isRefundPending ? "refund_pending" : "confirmed · paid"}
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-extrabold text-foreground">
            {isRefundPending ? "Batch Sold Out — Refund Pending" : "Pre-order Confirmed!"}
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            {isRefundPending
              ? "The final kilograms were claimed just before your SSLCommerz callback completed. Your payment is recorded and marked Refund Pending for refund processing."
              : "Your orchard share is reserved and queued for dispatch."}
          </p>
        </div>

        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-surface-muted" />
        ) : (
          <dl className="space-y-2.5 rounded-2xl bg-surface-muted p-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Transaction ID</dt>
              <dd className="font-mono text-xs font-semibold tabular-nums text-foreground">
                {order?.tranId || tranId || "—"}
              </dd>
            </div>
            {order && (
              <>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Batch</dt>
                  <dd className="truncate font-semibold text-foreground">{order.batchTitle}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Quantity</dt>
                  <dd className="font-semibold tabular-nums text-foreground">
                    {order.quantityKg} kg
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-border pt-2.5">
                  <dt className="font-semibold text-foreground">Amount Paid</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums text-orange-600 dark:text-orange-400">
                    {formatBDT(order.totalAmount)}
                  </dd>
                </div>
              </>
            )}
          </dl>
        )}

        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard/user/orders"
            className="flex-1 rounded-full bg-[#0f172a] px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            My Orders
          </Link>
          <Link
            href="/batches"
            className="flex-1 rounded-full border border-border px-5 py-3 text-center text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
          >
            Browse More
          </Link>
        </div>
      </article>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <React.Suspense fallback={<div className="py-20 text-center text-sm text-muted">Loading...</div>}>
      <PaymentSuccessContent />
    </React.Suspense>
  );
}

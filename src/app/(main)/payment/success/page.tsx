"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, PackageCheck } from "lucide-react";
import { formatBDT } from "@/lib/format";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") ?? "KH-20261224-DEMO";
  const batch = searchParams.get("batch") ?? "Rajshahi Himsagar Mango, Early Orchard Pick";
  const kg = Number(searchParams.get("kg")) || 10;
  const amount = Number(searchParams.get("amount")) || 1320;
  const isRefundPending = searchParams.get("status") === "refund_pending";

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
            isRefundPending
              ? "bg-orange-500/12 text-orange-600 dark:text-orange-400"
              : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {isRefundPending ? (
            <AlertTriangle className="h-8 w-8" />
          ) : (
            <CheckCircle2 className="h-8 w-8" />
          )}
        </div>

        <h1 className="mt-5 text-2xl font-bold text-foreground sm:text-3xl">
          {isRefundPending ? "Batch Sold Out — Refund Pending" : "Pre-order Confirmed!"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {isRefundPending
            ? "Your payment was valid, but another buyer reserved the remaining kilograms just before validation. Your order is marked Refund Pending and our team will refund it."
            : "Thank you! Your SSLCommerz payment has been verified and your kilograms are reserved."}
        </p>

        <div className="mt-6 space-y-2.5 rounded-2xl border border-border bg-surface-muted/50 p-4 text-left text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-muted">Transaction ID</span>
            <span className="font-mono text-xs font-semibold text-foreground">{tranId}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-muted">Batch</span>
            <span className="truncate font-medium text-foreground">{batch}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-muted">Quantity</span>
            <span className="font-medium text-foreground">{kg} kg</span>
          </div>
          <div className="flex justify-between gap-2 border-t border-border pt-2.5 font-bold">
            <span className="text-foreground">Amount Paid</span>
            <span className="text-primary">{formatBDT(amount)}</span>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/dashboard/user/orders"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <PackageCheck className="h-4 w-4" />
            My Orders
          </Link>
          <Link
            href="/batches"
            className="inline-flex flex-1 items-center justify-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-surface-muted"
          >
            Browse More
          </Link>
        </div>
      </div>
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

import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentFailPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-foreground sm:text-3xl">
          Payment Failed
        </h1>
        <p className="mt-2 text-sm text-muted">
          Your SSLCommerz payment could not be completed. Nothing was charged from your account.
        </p>
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/batches"
            className="flex-1 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Back to Harvest Batches
          </Link>
          <Link
            href="/dashboard/user/orders"
            className="flex-1 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-surface-muted"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

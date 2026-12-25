import Link from "next/link";
import { Ban } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
          <Ban className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-foreground sm:text-3xl">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-muted">
          You cancelled the checkout before completing payment. Nothing was charged.
        </p>
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/batches"
            className="flex-1 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Return to Batches
          </Link>
          <Link
            href="/"
            className="flex-1 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-surface-muted"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

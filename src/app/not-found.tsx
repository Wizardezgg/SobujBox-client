import Link from "next/link";
import { Sprout } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-muted/70">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <div className="w-full max-w-lg space-y-6 text-center">
          <div className="relative mx-auto inline-flex">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-sky-500/12 text-sky-700 dark:text-sky-300">
              <Sprout className="h-11 w-11" />
            </div>
            <span className="absolute -right-3 -top-2 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold tabular-nums text-white shadow-sm">
              404
            </span>
          </div>

          <div className="space-y-2.5">
            <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
              This harvest field is empty
            </h1>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              The batch or page you&apos;re looking for may have closed for the season or moved to
              a new district route.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-orange-400"
            >
              ← Back to Home
            </Link>
            <Link
              href="/batches"
              className="rounded-full border border-border bg-surface px-7 py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
            >
              Browse Harvests
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

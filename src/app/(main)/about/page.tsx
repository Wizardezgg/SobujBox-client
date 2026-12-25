import Link from "next/link";
import { CloudRain, Coins, ShieldCheck, Truck } from "lucide-react";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Admin-Verified Operators",
    text: "Every orchard guild and cooperative passes on-ground NID, trade license, and harvest quality checks before listing a single batch.",
    tone: "sky",
  },
  {
    icon: Coins,
    title: "Zero Middlemen Markup",
    text: "Farmers set fair farm-gate rates upfront. Buyers pay honest seasonal prices without bazaar broker commissions.",
    tone: "tangerine",
  },
  {
    icon: Truck,
    title: "Clear Fulfilment Tracking",
    text: "Follow your pre-order from tree picking and crate grading to district cold-chain dispatch and Dhaka doorstep arrival.",
    tone: "sky",
  },
  {
    icon: CloudRain,
    title: "Flood & Storm Refund Protection",
    text: "If severe monsoon weather or transport disruption cancels a harvest lot, all confirmed paid orders are automatically marked Refund Pending for full refund processing.",
    tone: "tangerine",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100vh-5rem)] bg-surface-muted/70">
      <div className="mx-auto max-w-6xl space-y-16 px-4 pb-20 pt-14 sm:px-6 lg:px-8">
        {/* Editorial Intro */}
        <section className="max-w-3xl space-y-5">
          <span className="inline-flex items-center rounded-full bg-sky-500/12 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            About SobujBox
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-[3.5rem]">
            Shortening the distance from orchard to kitchen.
          </h1>
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            Traditional produce in Bangladesh passes through 3–4 middlemen before reaching your
            table, eroding farmer margins and freshness. SobujBox connects urban households
            directly with verified district cooperatives through transparent pre-order harvest
            batches.
          </p>
        </section>

        {/* 2x2 Trust Pillar Cards */}
        <section aria-label="Trust pillars" className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {PILLARS.map((card) => {
            const Icon = card.icon;
            const iconStyle =
              card.tone === "sky"
                ? "bg-sky-500/12 text-sky-700 dark:text-sky-300"
                : "bg-orange-500/12 text-orange-700 dark:text-orange-300";

            return (
              <article
                key={card.title}
                className="space-y-4 rounded-3xl border border-border bg-surface p-8 shadow-[0_12px_32px_rgba(15,23,42,0.06)] dark:shadow-none"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconStyle}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">{card.title}</h2>
                <p className="text-sm leading-relaxed text-muted">{card.text}</p>
              </article>
            );
          })}
        </section>

        {/* Deep Slate Navy CTA Banner */}
        <section className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-[#0f172a] p-10 text-white shadow-[0_10px_30px_rgba(15,23,42,0.12)] md:p-14 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-3">
            <span className="inline-flex items-center rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-400">
              Season 2026 Live
            </span>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Ready to claim your next harvest box?
            </h2>
            <p className="text-sm text-slate-300 sm:text-base">
              Explore open district batches or create an account to manage pre-orders and track
              deliveries.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <Link
              href="/batches"
              className="rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-orange-400"
            >
              Browse Batches →
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-white/35 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
            >
              Register
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

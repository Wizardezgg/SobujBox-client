import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Sprout, Truck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          About SobujBox
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Shortening the distance from orchard to kitchen
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
          In Bangladesh, mangoes, lychees, aromatic rice, wild honey, and river fish commonly pass
          through 3 to 4 middlemen before reaching a city home. Farmers earn less while buyers pay
          more for produce they cannot trace. SobujBox connects verified grower cooperatives
          directly with buyers through transparent harvest pre-orders.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {[
          {
            icon: ShieldCheck,
            title: "Admin-Verified Operators",
            text: "Every farmer cooperative or agro-entrepreneur must be verified by an admin before listing a single harvest batch.",
          },
          {
            icon: Leaf,
            title: "Zero Middlemen Markup",
            text: "Growers set fair per-kg rates directly and know exact demand before picking begins.",
          },
          {
            icon: Truck,
            title: "Clear Fulfilment Tracking",
            text: "Every batch moves transparently from Open → Dispatched → Delivered, keeping buyers updated at every stage.",
          },
          {
            icon: Sprout,
            title: "Flood & Storm Protection",
            text: "If a harvest fails before dispatch, the operator cancels the batch and all paid orders automatically enter Refund Pending.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl border border-border bg-surface p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-sans text-lg font-semibold text-foreground">
                {card.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{card.text}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-primary p-8 text-primary-foreground">
        <div>
          <h2 className="text-2xl font-bold">Ready to reserve this season&apos;s harvest?</h2>
          <p className="mt-1 text-sm opacity-85">
            Browse verified batches or register your cooperative today.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/batches"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Browse Batches
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}

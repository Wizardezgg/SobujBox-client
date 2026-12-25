import Link from "next/link";
import { ArrowRight, Check, CreditCard, Search, Truck, Upload } from "lucide-react";
import { HeroSection } from "@/components/home/HeroSection";
import { BatchCard } from "@/components/batch/BatchCard";
import { MOCK_BATCHES, MOCK_CROPS } from "@/lib/mock-data";

const STEPS = [
  {
    step: "01",
    title: "Choose Harvest",
    desc: "Browse live district batches with verified picking dates and cooperative ratings.",
    icon: Search,
  },
  {
    step: "02",
    title: "Pre-order kg",
    desc: "Lock in your exact kilogram share before harvesting begins at the farm.",
    icon: Upload,
  },
  {
    step: "03",
    title: "Pay via SSLCommerz",
    desc: "Instant checkout with bKash, Nagad, or cards—protected until dispatch.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Delivered Fresh",
    desc: "Tracked crates straight from the district hub to your kitchen door.",
    icon: Truck,
  },
];

export default function HomePage() {
  const openBatches = MOCK_BATCHES.filter(
    (b) => b.status === "open" && b.availableKg > 0
  ).slice(0, 6);

  return (
    <>
      <HeroSection />

      {/* Open Harvest Batches */}
      <section className="bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-sky-500">
                Active Drops
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-extrabold text-foreground sm:text-[2.75rem]">
                Open Harvests
              </h2>
              <p className="mt-2 text-base text-muted sm:text-lg">
                Reserve by the kilogram from verified orchard and paddy batches.
              </p>
            </div>
            <Link
              href="/batches"
              className="inline-flex items-center self-start rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-sky-500 hover:text-sky-500 sm:self-auto"
            >
              View all batches →
            </Link>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2 lg:grid-cols-3">
            {openBatches.map((batch, idx) => (
              <BatchCard key={batch._id} batch={batch} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Bento Grid — How It Works & Why Direct */}
      <section className="bg-surface-muted py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <span className="mb-4 inline-flex items-center rounded-full bg-sky-500/12 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              How It Works
            </span>
            <h2 className="font-display text-3xl font-extrabold leading-tight text-foreground sm:text-[2.75rem]">
              From orchard bough to your kitchen, without middlemen.
            </h2>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
              {STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col justify-between gap-8 rounded-3xl border border-border/70 bg-surface p-7 shadow-[0_8px_28px_rgba(15,23,42,0.04)] dark:shadow-none"
                  >
                    <div className="flex items-start justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-500">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-display text-4xl font-extrabold tabular-nums text-muted/30">
                        {item.step}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-8 rounded-3xl bg-[#0f172a] p-8 text-white lg:col-span-4">
              <div>
                <span className="mb-5 inline-flex items-center rounded-full bg-orange-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-400">
                  Why Direct
                </span>
                <h3 className="font-display text-3xl font-extrabold leading-tight text-white">
                  Better for the grower. Fresher for your table.
                </h3>
              </div>

              <ul className="space-y-5">
                {[
                  {
                    title: "0 middlemen",
                    desc: "No wholesale syndicate markups or cold-storage delays.",
                  },
                  {
                    title: "35% higher farmer income",
                    desc: "Settlement goes straight to cooperative grower accounts.",
                  },
                  {
                    title: "Verified co-ops only",
                    desc: "Every orchard is inspected for carbide-free natural ripening.",
                  },
                ].map((pt) => (
                  <li key={pt.title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">{pt.title}</p>
                      <p className="text-xs leading-relaxed text-slate-300">{pt.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Crops in Season */}
      <section className="bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="font-display text-3xl font-extrabold text-foreground sm:text-[2.75rem]">
              Crops in Season
            </h2>
            <p className="mt-2 text-base text-muted sm:text-lg">
              Peak regional harvests available across Bangladesh right now.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {MOCK_CROPS.slice(0, 4).map((crop, idx) => (
              <Link
                key={crop._id}
                href={`/batches?category=${encodeURIComponent(crop.category)}`}
                className="group relative aspect-square overflow-hidden rounded-3xl bg-[#0f172a] shadow-md"
              >
                <img
                  src={crop.image}
                  alt={crop.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(15,23,42,0) 40%, rgba(15,23,42,0.88) 100%)",
                  }}
                />
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-2">
                  <h3 className="font-display text-xl font-extrabold text-white">{crop.name}</h3>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      idx % 2 === 0
                        ? "bg-orange-500 text-white"
                        : "bg-sky-500 text-white"
                    }`}
                  >
                    {crop.season.split(" to ").slice(0, 2).join(" – ")}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bold Slate Navy CTA Banner */}
      <section className="bg-background pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-10 rounded-3xl bg-[#0f172a] px-8 py-14 text-white sm:px-14 sm:py-16 lg:flex-row lg:items-center lg:py-20">
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex items-center rounded-full bg-sky-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-400">
                Cooperative Network
              </span>
              <h2 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-[2.75rem]">
                Grow something worth pre-ordering.
              </h2>
              <p className="text-base text-slate-300 sm:text-lg">
                Reserve your household&apos;s seasonal crates or onboard your district farming
                cooperative to SobujBox.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <Link
                href="/batches"
                className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-orange-600"
              >
                Browse Harvests
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-slate-600 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Join as Operator
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Truck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Batch } from "@/lib/types";

export function HeroSection() {
  const [featured, setFeatured] = React.useState<Batch | null>(null);

  React.useEffect(() => {
    apiFetch<{ ok: boolean; batches: Batch[] }>("/api/batches?status=open&limit=20")
      .then((res) => {
        const available = (res.batches || []).filter(
          (b) => b.status === "open" && b.availableKg > 0 && b.totalKg > 0
        );
        if (available.length === 0) return;

        // Pick the most popular / nearly sold-out open batch (tie-break by soonest harvest date).
        available.sort((a, b) => {
          const ratioA = (a.totalKg - a.availableKg) / a.totalKg;
          const ratioB = (b.totalKg - b.availableKg) / b.totalKg;
          if (ratioB !== ratioA) return ratioB - ratioA;
          return new Date(a.harvestDate).getTime() - new Date(b.harvestDate).getTime();
        });

        setFeatured(available[0]);
      })
      .catch(() => {
        // Keep hero clean if API is temporarily unreachable.
      });
  }, []);

  const bookedPct =
    featured && featured.totalKg > 0
      ? Math.round(((featured.totalKg - featured.availableKg) / featured.totalKg) * 100)
      : 0;

  return (
    <section className="relative overflow-hidden bg-background pb-16 pt-12 sm:pb-24 sm:pt-16">
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Copy */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-6"
        >
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
            Straight from <span className="text-sky-600 dark:text-sky-400">64 districts</span> to
            your table.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Reserve single-origin mangoes, Dinajpur lychees, aromatic Chinigura rice, and raw
            honey directly from verified farmer cooperatives before picking day.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/batches"
              className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-[#0f172a] shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:bg-orange-400"
            >
              Pre-order Now
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center rounded-full border border-border bg-surface px-7 py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
            >
              Sell Your Harvest
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm font-medium text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              Verified Co-ops
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              SSLCommerz Secured
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              Batch Traceable
            </span>
          </div>
        </motion.div>

        {/* Right Produce Collage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="relative lg:col-span-6"
        >
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-7 overflow-hidden rounded-3xl bg-surface-muted shadow-md">
              <img
                src="https://images.unsplash.com/photo-1553279768-865429fa0078?w=900&q=85"
                alt="Fresh Rajshahi Himsagar mangoes"
                fetchPriority="high"
                className="h-full min-h-[300px] w-full object-cover sm:min-h-[360px]"
              />
            </div>
            <div className="col-span-5 flex flex-col gap-4">
              <div className="flex-1 overflow-hidden rounded-3xl bg-surface-muted shadow-md">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Lychee_fruits_and_seed.jpg/960px-Lychee_fruits_and_seed.jpg"
                  alt="Fresh Dinajpur lychee"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 overflow-hidden rounded-3xl bg-surface-muted shadow-md">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Runny_hunny.jpg/960px-Runny_hunny.jpg"
                  alt="Raw Sundarbans honey"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Live Dynamic Ending-Soon / Most Popular Batch Card */}
          {featured && (
            <Link
              href={`/batches/${featured._id}`}
              className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-[0_14px_40px_rgba(15,23,42,0.10)] transition-transform hover:-translate-y-0.5 hover:border-sky-500 sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0 sm:min-w-[320px]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-700 dark:text-sky-400">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                    Ending Soon · {bookedPct}% booked
                  </p>
                  <p className="truncate text-sm font-bold text-foreground">{featured.title}</p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-display text-base font-extrabold tabular-nums text-orange-700 dark:text-orange-400">
                  {formatBDT(featured.pricePerKg)}/kg
                </p>
                <p className="text-[11px] tabular-nums text-muted">
                  {featured.availableKg.toLocaleString()} kg left
                </p>
              </div>
            </Link>
          )}
        </motion.div>
      </div>
    </section>
  );
}

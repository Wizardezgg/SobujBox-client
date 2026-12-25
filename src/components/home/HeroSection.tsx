"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Truck } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background pb-16 pt-12 sm:pb-24 sm:pt-16">
      {/* Subtle cool sky & warm citrus radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(14,165,233,0.14), transparent 38%), radial-gradient(circle at 10% 80%, rgba(249,115,22,0.10), transparent 40%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Copy */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Live Seasonal Harvest Drops
          </span>

          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
            Straight from <span className="text-sky-500">64 districts</span> to your table.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Reserve single-origin mangoes, Dinajpur lychees, aromatic Chinigura rice, and raw
            honey directly from verified farmer cooperatives before picking day.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/batches"
              className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:bg-orange-600 hover:-translate-y-0.5"
            >
              Pre-order Now
              <ArrowRight className="h-4 w-4" />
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
              <ShieldCheck className="h-4 w-4 text-sky-500" />
              Verified Co-ops
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-sky-500" />
              SSLCommerz Secured
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-orange-500" />
              Batch Traceable
            </span>
          </div>
        </motion.div>

        {/* Right Produce Bento Collage */}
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
                className="h-72 w-full object-cover sm:h-80"
              />
            </div>
            <div className="col-span-5 flex flex-col gap-4">
              <div className="flex-1 overflow-hidden rounded-3xl bg-surface-muted shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1591638232853-89f87c65be34?w=600&q=85"
                  alt="Fresh Dinajpur lychees"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 overflow-hidden rounded-3xl bg-surface-muted shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=85"
                  alt="Raw Sundarbans honey"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Floating Delivery Badge */}
          <Link
            href="/batches/batch-1"
            className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-[0_14px_40px_rgba(15,23,42,0.10)] transition-transform hover:-translate-y-0.5 sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0 sm:min-w-[310px]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-500">
                <Truck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  Featured Batch
                </p>
                <p className="text-sm font-bold text-foreground">Rajshahi Himsagar Mango</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display text-base font-extrabold text-orange-500">৳120/kg</p>
              <p className="text-[11px] text-muted">640 kg left</p>
            </div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

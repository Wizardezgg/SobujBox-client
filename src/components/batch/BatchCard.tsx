"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Batch } from "@/lib/types";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";

interface BatchCardProps {
  batch: Batch;
  index?: number;
}

export function BatchCard({ batch, index = 0 }: BatchCardProps) {
  const isSoldOut = batch.availableKg <= 0;
  const soldPercent = Math.min(
    100,
    Math.round(((batch.totalKg - batch.availableKg) / Math.max(1, batch.totalKg)) * 100)
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
      whileHover={{ y: -4 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/80 bg-surface shadow-[0_8px_28px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_18px_42px_rgba(15,23,42,0.10)] dark:shadow-none"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        <img
          src={batch.image}
          alt={batch.title}
          className={cn(
            "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
            isSoldOut && "grayscale-[45%] opacity-80"
          )}
        />
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-md",
              isSoldOut
                ? "bg-rose-600 text-white"
                : "bg-white/92 text-[#0f172a]"
            )}
          >
            {isSoldOut ? "Sold Out" : batch.cropName}
          </span>
          {batch.averageRating && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0f172a]/80 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-md">
              <span className="text-orange-400">★</span> {batch.averageRating.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
        <div>
          <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-foreground">
            {batch.title}
          </h3>
          <p className="mt-1 text-xs text-muted">
            {batch.farmName} · {batch.district}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="tabular-nums text-muted">{soldPercent}% booked</span>
              <span className="font-semibold tabular-nums text-foreground">
                {isSoldOut ? "0 kg left" : `${batch.availableKg.toLocaleString()} kg left`}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  isSoldOut ? "bg-rose-500" : "bg-sky-500"
                )}
                style={{ width: `${soldPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="font-display text-2xl font-extrabold tabular-nums text-orange-500">
              {formatBDT(batch.pricePerKg)}{" "}
              <span className="font-sans text-xs font-normal text-muted">/kg</span>
            </span>

            <Link
              href={`/batches/${batch._id}`}
              className={cn(
                "rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                isSoldOut
                  ? "bg-surface-muted text-muted"
                  : "bg-[#0f172a] text-white hover:bg-orange-500 dark:bg-sky-500 dark:text-[#082f49] dark:hover:bg-orange-500 dark:hover:text-white"
              )}
            >
              {isSoldOut ? "Sold Out" : "View Details"}
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

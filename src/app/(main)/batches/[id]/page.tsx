"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ShieldCheck,
  Store,
  Truck,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { StatusBadge } from "@/components/common/StatusBadge";
import { apiFetch } from "@/lib/api";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { formatBDT, formatDate, isFutureDate } from "@/lib/format";
import type { Batch, Order } from "@/lib/types";

export default function BatchDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [batch, setBatch] = React.useState<Batch | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [phone, setPhone] = React.useState(user?.phone ?? "");
  const [district, setDistrict] = React.useState(user?.district ?? "Dhaka");
  const [address, setAddress] = React.useState(user?.address ?? "");
  const [quantity, setQuantity] = React.useState("5");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch<{ ok: boolean; batch: Batch }>(`/api/batches/${params?.id}`)
      .then((res) => {
        if (!active) return;
        setBatch(res.batch);
        setQuantity(String(res.batch.minOrderKg));
      })
      .catch(() => {
        if (active) setBatch(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params?.id]);

  React.useEffect(() => {
    if (user) {
      if (!phone && user.phone) setPhone(user.phone);
      if (user.district) setDistrict(user.district);
      if (!address && user.address) setAddress(user.address);
    }
  }, [user, phone, address]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-[460px] animate-pulse rounded-3xl border border-border bg-surface" />
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-extrabold text-foreground">
          Harvest batch not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          This batch may have been removed or the link is invalid.
        </p>
        <Link
          href="/batches"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Harvest Batches
        </Link>
      </div>
    );
  }

  const isSoldOut = batch.availableKg <= 0;
  const isOpen = batch.status === "open";
  const isDateValid = isFutureDate(batch.harvestDate);
  const canOrder = isOpen && !isSoldOut && isDateValid;
  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);
  const soldPercent = Math.min(100, Math.round((soldKg / Math.max(1, batch.totalKg)) * 100));

  const qtyNum = Number(quantity);
  const isQtyValid =
    Number.isInteger(qtyNum) && qtyNum >= batch.minOrderKg && qtyNum <= batch.availableKg;
  const subtotal = isQtyValid ? qtyNum * batch.pricePerKg : 0;
  const total = isQtyValid ? subtotal + batch.deliveryCharge : 0;

  const handlePreOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/login?callbackUrl=/batches/${batch._id}`);
      return;
    }
    if (user.role !== "user") {
      toast.error("Only buyers can place orders.");
      return;
    }
    if (!isQtyValid) {
      toast.error(
        `Enter a whole number between ${batch.minOrderKg} and ${batch.availableKg} kg.`
      );
      return;
    }
    if (!phone.trim() || !address.trim()) {
      toast.error("Please provide phone number and delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await apiFetch<{ ok: boolean; order: Order }>("/api/orders", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          batchId: batch._id,
          quantityKg: qtyNum,
          buyerPhone: phone.trim(),
          deliveryDistrict: district,
          deliveryAddress: address.trim(),
        }),
      });

      const payRes = await apiFetch<{ ok: boolean; GatewayPageURL: string }>(
        "/api/payment/init",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({ orderId: orderRes.order._id }),
        }
      );

      toast.success("Redirecting to SSLCommerz checkout...");
      window.location.href = payRes.GatewayPageURL;
    } catch (err) {
      toast.error((err as Error).message || "Could not start checkout.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-surface-muted/70">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/batches"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-sky-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all harvests
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
              <div className="relative aspect-[16/10] w-full bg-surface-muted">
                <img
                  src={batch.image}
                  alt={batch.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <StatusBadge
                    status={isSoldOut ? "sold_out" : batch.status}
                    label={isSoldOut ? "Sold Out" : undefined}
                  />
                  <span className="rounded-full bg-white/92 px-3 py-0.5 text-xs font-semibold text-[#0f172a]">
                    {batch.category}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                  {batch.cropName}
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                  {batch.title}
                </h1>

                <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-sky-500" />
                    {batch.district}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-sky-500" />
                    Harvest: {formatDate(batch.harvestDate)}
                  </span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
                  {batch.description}
                </p>

                <div className="mt-6 rounded-2xl bg-surface-muted p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-foreground">
                      {batch.availableKg.toLocaleString()} kg available of{" "}
                      {batch.totalKg.toLocaleString()} kg
                    </span>
                    <span className="font-bold text-sky-600 dark:text-sky-400">
                      {soldPercent}% booked
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className={`h-full rounded-full ${isSoldOut ? "bg-rose-500" : "bg-sky-500"}`}
                      style={{ width: `${soldPercent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-border bg-background p-3.5 text-center">
                    <p className="text-xs text-muted">Price / kg</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-orange-500">
                      {formatBDT(batch.pricePerKg)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-3.5 text-center">
                    <p className="text-xs text-muted">Min Order</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-foreground">
                      {batch.minOrderKg} kg
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-3.5 text-center">
                    <p className="text-xs text-muted">Delivery Fee</p>
                    <p className="mt-1 font-display text-lg font-extrabold text-foreground">
                      {formatBDT(batch.deliveryCharge)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600">
                  <Store className="h-6 w-6" />
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-base font-semibold text-foreground">
                    {batch.farmName}
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  </p>
                  <p className="text-xs text-muted">
                    Managed by {batch.operatorName} · {batch.district}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <UserCheck className="h-3.5 w-3.5" />
                Verified Operator
              </span>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-border bg-surface p-6 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <p className="text-xs text-muted">Pre-order Rate</p>
                  <p className="font-display text-2xl font-extrabold text-orange-500">
                    {formatBDT(batch.pricePerKg)}
                    <span className="font-sans text-sm font-normal text-muted"> / kg</span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-muted">
                  <Truck className="h-4 w-4 text-sky-500" />
                  +{formatBDT(batch.deliveryCharge)} delivery
                </span>
              </div>

              {!canOrder ? (
                <div className="mt-5 rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300">
                  {isSoldOut
                    ? "This batch is completely Sold Out."
                    : !isOpen
                      ? `Ordering is closed because this batch is ${batch.status}.`
                      : "The harvest date for this batch has already passed."}
                </div>
              ) : !user ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm text-muted">
                    Sign in as a buyer to reserve kilograms and complete your payment with
                    SSLCommerz.
                  </p>
                  <Link
                    href={`/login?callbackUrl=/batches/${batch._id}`}
                    className="block w-full rounded-full bg-orange-500 px-5 py-3 text-center text-sm font-bold text-white hover:bg-orange-400"
                  >
                    Login to Pre-order
                  </Link>
                </div>
              ) : user.role !== "user" ? (
                <div className="mt-5 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300">
                  Only buyers can place orders.
                </div>
              ) : (
                <form onSubmit={handlePreOrder} className="mt-5 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-muted">Buyer Name</label>
                      <input
                        type="text"
                        value={user.name}
                        readOnly
                        className="mt-1 w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-sm text-foreground"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted">Email</label>
                      <input
                        type="email"
                        value={user.email}
                        readOnly
                        className="mt-1 w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-sm text-foreground"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-foreground">Quantity (kg)</label>
                      <input
                        type="number"
                        min={batch.minOrderKg}
                        max={batch.availableKg}
                        step={1}
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-foreground">Phone Number</label>
                      <div className="mt-1 flex overflow-hidden rounded-xl border border-border bg-background focus-within:border-sky-500">
                        <span className="flex shrink-0 items-center border-r border-border bg-surface-muted px-2.5 text-sm font-semibold text-muted">
                          +88
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={11}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                          placeholder="01712345678"
                          className="w-full bg-transparent px-3 py-2 text-sm text-foreground focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground">Delivery District</label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                    >
                      {BANGLADESH_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground">Delivery Address</label>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, road, area..."
                      className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2 rounded-2xl bg-surface-muted p-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted">
                        Produce ({isQtyValid ? qtyNum : 0} kg × {formatBDT(batch.pricePerKg)})
                      </span>
                      <span className="font-semibold text-foreground">{formatBDT(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Flat Delivery Charge</span>
                      <span className="font-semibold text-foreground">
                        {formatBDT(batch.deliveryCharge)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold">
                      <span className="text-foreground">Total Payable</span>
                      <span className="text-orange-500">{formatBDT(total)}</span>
                    </div>
                  </div>

                  {!isQtyValid && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">
                      Quantity must be a whole number between {batch.minOrderKg} and{" "}
                      {batch.availableKg} kg.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={!isQtyValid || submitting}
                    className="w-full rounded-full bg-orange-500 px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? "Connecting to SSLCommerz..."
                      : `Pre-order & Pay ${formatBDT(total)}`}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

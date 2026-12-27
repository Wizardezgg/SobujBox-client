"use client";

import * as React from "react";
import { Download, Star } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { apiFetch } from "@/lib/api";
import { downloadOrderInvoicePdf } from "@/lib/invoice";
import { formatBDT, formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";

const FILTERS = ["all", "confirmed", "dispatched", "delivered", "cancelled", "failed"] as const;

export default function UserOrdersPage() {
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]>("all");
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [reviewOrder, setReviewOrder] = React.useState<Order | null>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [payingId, setPayingId] = React.useState<string | null>(null);

  const handlePayAgain = async (order: Order) => {
    setPayingId(order._id);
    try {
      const res = await apiFetch<{ ok: boolean; GatewayPageURL?: string }>(
        "/api/payment/init",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({ orderId: order._id }),
        }
      );
      if (!res.GatewayPageURL) {
        toast.error("Could not start SSLCommerz checkout.");
        return;
      }
      window.location.href = res.GatewayPageURL;
    } catch (err) {
      toast.error((err as Error).message || "Could not start payment.");
    } finally {
      setPayingId(null);
    }
  };

  React.useEffect(() => {
    setLoading(true);
    const qs = filter === "all" ? "" : `?status=${filter}`;
    apiFetch<{ ok: boolean; orders: Order[] }>(`/api/orders/my${qs}`, { auth: true })
      .then((res) => setOrders(res.orders || []))
      .catch((err) => toast.error((err as Error).message || "Could not load orders."))
      .finally(() => setLoading(false));
  }, [filter]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrder) return;
    try {
      const res = await apiFetch<{ ok: boolean; order: Order }>(
        `/api/orders/${reviewOrder._id}/review`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ rating, reviewComment: comment.trim() }),
        }
      );
      setOrders((prev) =>
        prev.map((o) => (o._id === reviewOrder._id ? res.order : o))
      );
      toast.success("Thank you for rating this harvest!");
      setReviewOrder(null);
      setComment("");
    } catch (err) {
      toast.error((err as Error).message || "Failed to submit review.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          My Pre-Orders
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track every order status, download paid invoices, and review delivered harvests.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
              filter === item
                ? "bg-[#0f172a] text-white dark:bg-sky-500 dark:text-[#082f49]"
                : "border border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="No pre-orders match the selected status filter."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Harvest Batch</th>
                  <th className="px-5 py-3">Farm</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Harvest</th>
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-surface-muted/25">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={order.image}
                          alt={order.batchTitle}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                        <span className="max-w-[200px] truncate font-medium text-foreground">
                          {order.batchTitle}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-muted">{order.farmName}</td>
                    <td className="px-5 py-3.5 text-foreground">{order.quantityKg} kg</td>
                    <td className="px-5 py-3.5 font-semibold text-orange-600 dark:text-orange-400">
                      {formatBDT(order.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-muted">{formatDate(order.harvestDate)}</td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      {order.status === "confirmed" ||
                      order.status === "dispatched" ||
                      order.status === "delivered" ? (
                        (() => {
                          const step =
                            order.status === "delivered"
                              ? 3
                              : order.status === "dispatched"
                                ? 2
                                : 1;
                          const fillColor =
                            step === 3
                              ? "bg-emerald-500"
                              : step === 2
                                ? "bg-sky-500"
                                : "bg-orange-500";
                          return (
                            <div className="min-w-[140px] space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-semibold capitalize text-foreground">
                                  {order.status}
                                </span>
                                <span className="tabular-nums text-muted">{step}/3</span>
                              </div>
                              <div className="grid grid-cols-3 gap-1">
                                {[1, 2, 3].map((n) => (
                                  <span
                                    key={n}
                                    className={`h-1.5 rounded-full ${
                                      n <= step ? fillColor : "bg-surface-muted"
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <StatusBadge status={order.status} />
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {order.status === "pending" && order.paymentStatus === "unpaid" && (
                          <button
                            type="button"
                            disabled={payingId === order._id}
                            onClick={() => handlePayAgain(order)}
                            className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-3.5 py-1.5 text-xs font-bold text-[#0f172a] transition-colors hover:bg-orange-400 disabled:opacity-60"
                          >
                            {payingId === order._id ? "Redirecting..." : "Pay Now"}
                          </button>
                        )}
                        {order.paymentStatus === "paid" && (
                          <button
                            type="button"
                            onClick={() => {
                              downloadOrderInvoicePdf(order);
                              toast.success(`Downloaded invoice ${order.tranId}`);
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-muted"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Invoice
                          </button>
                        )}
                        {order.status === "delivered" && !order.rating && (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewOrder(order);
                              setRating(5);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-orange-400"
                          >
                            <Star className="h-3.5 w-3.5" />
                            Rate
                          </button>
                        )}
                        {order.rating && (
                          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-500">
                            <Star className="h-3.5 w-3.5 fill-amber-400" />
                            {order.rating}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={submitReview}
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <h2 className="text-lg font-bold text-foreground">Rate your harvest</h2>
            <p className="mt-1 text-xs text-muted">{reviewOrder.batchTitle}</p>

            <div className="mt-4 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating ? "fill-amber-400 text-amber-400" : "text-border"
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how fresh the produce arrived..."
              className="mt-4 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-400"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

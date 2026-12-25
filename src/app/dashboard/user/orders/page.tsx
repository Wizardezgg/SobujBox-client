"use client";

import * as React from "react";
import { Download, Star } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { MOCK_ORDERS } from "@/lib/mock-data";
import { formatBDT, formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";

const FILTERS = ["all", "confirmed", "dispatched", "delivered", "cancelled", "failed"] as const;

export default function UserOrdersPage() {
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]>("all");
  const [orders, setOrders] = React.useState<Order[]>(() =>
    MOCK_ORDERS.filter((o) => o.buyerEmail === "buyer@sobujbox.com")
  );
  const [reviewOrder, setReviewOrder] = React.useState<Order | null>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrder) return;
    setOrders((prev) =>
      prev.map((o) =>
        o._id === reviewOrder._id
          ? { ...o, rating, reviewComment: comment.trim(), reviewedAt: new Date().toISOString() }
          : o
      )
    );
    toast.success("Thank you for rating this harvest!");
    setReviewOrder(null);
    setComment("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">My Pre-Orders</h1>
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
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
              filter === item
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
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
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => (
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
                    <td className="px-5 py-3.5 font-semibold text-foreground">
                      {formatBDT(order.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-muted">{formatDate(order.harvestDate)}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {order.paymentStatus === "paid" && (
                          <button
                            type="button"
                            onClick={() =>
                              toast.success(`Invoice ${order.tranId} ready (PDF export next)`)
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted"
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
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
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
                      star <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-border"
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
              className="mt-4 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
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

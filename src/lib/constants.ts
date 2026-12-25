import type { CropCategory } from "./types";

export const CROP_CATEGORIES: CropCategory[] = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

export const STATUS_BADGE_STYLES: Record<string, string> = {
  // Positive / Open / Paid
  open: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  confirmed: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  paid: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  VALID: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  active: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  verified: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",

  // In transit
  dispatched: "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25",

  // Completed
  delivered: "bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/25",

  // Pending
  pending: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  unpaid: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  inactive: "bg-stone-500/12 text-stone-700 dark:text-stone-300 border-stone-500/25",

  // Refund
  refund_pending: "bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/25",

  // Error / Closed / Cancelled
  cancelled: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25",
  failed: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25",
  FAILED: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25",
  CANCELLED: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25",
  sold_out: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25",
};

export const ROLE_DASHBOARD_PATH = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const;

export const ROLE_LABELS = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
} as const;

export const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
] as const;

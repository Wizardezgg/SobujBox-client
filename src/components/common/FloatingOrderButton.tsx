"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

export function FloatingOrderButton() {
  const pathname = usePathname();
  const { user } = useAuth();

  // Hide for operators and admins (including shared /dashboard/profile) so workspace actions stay clear.
  if (
    user?.role === "operator" ||
    user?.role === "admin" ||
    pathname.startsWith("/dashboard/operator") ||
    pathname.startsWith("/dashboard/admin")
  ) {
    return null;
  }

  // Buyers go to their orders when already browsing batches; everyone else goes to browse & order.
  const isOnBatches = pathname.startsWith("/batches");
  const href = isOnBatches && user?.role === "user" ? "/dashboard/user/orders" : "/batches";
  const label = isOnBatches && user?.role === "user" ? "My orders" : "Order harvest";

  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="group fixed bottom-5 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-border bg-[#0f172a] px-5 text-sm font-bold text-white shadow-[0_12px_32px_rgba(15,23,42,0.28)] transition-transform hover:-translate-y-0.5 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 md:bottom-auto md:right-8 md:top-[84px] md:h-14 md:gap-2.5 md:px-7 md:text-base dark:bg-orange-500 dark:text-[#0f172a] dark:hover:bg-orange-400"
    >
      <ShoppingBag className="h-5 w-5 shrink-0 text-orange-400 dark:text-[#0f172a]" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

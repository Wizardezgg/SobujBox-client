"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  ShoppingBag,
  Sprout,
  User as UserIcon,
  Users,
  Wheat,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/common/Logo";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { FloatingOrderButton } from "@/components/common/FloatingOrderButton";
import { useAuth } from "@/components/providers/AuthProvider";
import { ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/operator/add-batch", label: "Add Batch", icon: PackagePlus },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: Sprout },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/crops", label: "Manage Crops", icon: Wheat },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "All Batches", icon: Sprout },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: ReceiptText },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);

  // Auto-collapse sidebar rail on medium laptop widths (1024-1279px) so content stays roomy.
  React.useEffect(() => {
    const syncSidebar = () => {
      if (window.innerWidth >= 1024 && window.innerWidth < 1280) {
        setCollapsed(true);
      } else if (window.innerWidth >= 1280) {
        setCollapsed(false);
      }
    };
    syncSidebar();
    window.addEventListener("resize", syncSidebar);
    return () => window.removeEventListener("resize", syncSidebar);
  }, []);

  React.useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-muted/70">
        <div className="animate-pulse text-sm text-muted">Loading workspace...</div>
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[user.role];

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-surface-muted/70">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Responsive Left Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col justify-between overflow-y-auto border-r border-border bg-surface transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0",
          collapsed ? "w-64 p-5 lg:w-[76px] lg:px-3 lg:py-5" : "w-64 p-5",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="space-y-8">
          <div className={cn("flex items-center px-1", collapsed ? "justify-between lg:justify-center" : "justify-between")}>
            {!collapsed ? (
              <Logo />
            ) : (
              <Link href="/" title="SobujBox" className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f172a] text-sm font-extrabold text-white">
                S
              </Link>
            )}
            <div className="lg:hidden">{collapsed && <Logo />}</div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-muted hover:bg-surface-muted lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-2">
            {!collapsed && (
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted">
                {ROLE_LABELS[user.role]} Menu
              </p>
            )}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === `/dashboard/${user.role}`
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                      collapsed && "lg:justify-center lg:px-2",
                      active
                        ? "bg-[#0f172a] text-white dark:bg-sky-500 dark:text-[#082f49]"
                        : "text-muted hover:bg-surface-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className={cn(collapsed && "lg:hidden")}>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="space-y-1 border-t border-border pt-5">
          <Link
            href="/"
            title="Back to Home"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-muted transition-colors hover:bg-surface-muted hover:text-foreground",
              collapsed && "lg:justify-center lg:px-2"
            )}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && "lg:hidden")}>Back to Home</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400",
              collapsed && "lg:justify-center lg:px-2"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && "lg:hidden")}>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border bg-surface/95 px-3 backdrop-blur-md sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-foreground lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-muted text-foreground transition-colors hover:border-sky-500 lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            <span className="truncate font-display text-sm font-bold text-foreground sm:text-base">
              {ROLE_LABELS[user.role]} Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2.5 rounded-full border border-border bg-surface-muted py-1 pl-1.5 pr-3 text-sm"
            >
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0f172a] text-xs font-bold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="hidden max-w-[120px] truncate font-semibold text-foreground sm:inline">
                {user.name}
              </span>
              <span className="hidden rounded-full bg-sky-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 sm:inline-flex dark:text-sky-300">
                {ROLE_LABELS[user.role]}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <FloatingOrderButton />
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut, Menu, User as UserIcon, X } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/common/Logo";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { useAuth } from "@/components/providers/AuthProvider";
import { PUBLIC_NAV_LINKS, ROLE_DASHBOARD_PATH, ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMenuOpen(false);
    toast.success("Logged out successfully");
    router.push("/");
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      {/* Floating Island Pill Navbar — completely distinct from flat full-width headers */}
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-full border border-border/80 bg-surface/90 px-4 shadow-[0_10px_35px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:px-5 dark:shadow-[0_10px_35px_rgba(0,0,0,0.35)]">
        <Logo />

        {/* Center Segmented Pill Rail */}
        <nav
          className="hidden items-center gap-1 rounded-full bg-surface-muted p-1 md:flex"
          aria-label="Main navigation"
        >
          {PUBLIC_NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-semibold transition-all",
                  active
                    ? "bg-surface text-foreground shadow-sm"
                    : "text-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />

          {!user ? (
            <>
              <Link
                href="/login"
                className="rounded-full px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                aria-expanded={dropdownOpen}
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[110px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-60 rounded-2xl border border-border bg-surface p-2 shadow-xl">
                  <div className="border-b border-border px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <span className="mt-1.5 inline-flex items-center rounded-full bg-sky-500/12 px-2 py-0.5 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                      {ROLE_LABELS[user.role]}
                    </span>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <Link
                      href={ROLE_DASHBOARD_PATH[user.role]}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted"
                    >
                      <LayoutDashboard className="h-4 w-4 text-muted" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted"
                    >
                      <UserIcon className="h-4 w-4 text-muted" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-foreground"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Floating Drawer */}
      {menuOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-border bg-surface p-4 shadow-xl md:hidden">
          <nav className="space-y-1">
            {PUBLIC_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "block rounded-2xl px-4 py-2.5 text-sm font-semibold",
                  isActive(link.href)
                    ? "bg-sky-500/12 text-sky-600 dark:text-sky-400"
                    : "text-muted hover:bg-surface-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-border pt-4">
            {!user ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full border border-border px-4 py-2.5 text-center text-sm font-semibold text-foreground"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full bg-orange-500 px-4 py-2.5 text-center text-sm font-bold text-white"
                >
                  Get Started
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                <Link
                  href={ROLE_DASHBOARD_PATH[user.role]}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-full bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-full border border-rose-500/30 px-4 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-400"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/common/Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { ROLE_DASHBOARD_PATH } from "@/lib/constants";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const { user, loginWithCredentials, loginAsDemo } = useAuth();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPass, setShowPass] = React.useState(false);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      router.replace(callbackUrl || ROLE_DASHBOARD_PATH[user.role]);
    }
  }, [user, router, callbackUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }
    setLoading(true);
    const res = await loginWithCredentials(email, password);
    setLoading(false);

    if (!res.ok || !res.user) {
      setError(res.error || "Invalid credentials.");
      toast.error(res.error || "Invalid credentials.");
      return;
    }

    toast.success(`Welcome back, ${res.user.name}!`);
    router.push(callbackUrl || ROLE_DASHBOARD_PATH[res.user.role]);
  };

  const quickLogin = (role: "user" | "operator" | "admin", verified = true) => {
    loginAsDemo(role, verified);
    toast.success(
      `Signed in as ${
        role === "operator" && !verified ? "Unverified Operator" : role
      } (preview)`
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-surface-muted/70 px-4 py-12 sm:px-6 md:p-10">
      <main className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_20px_50px_rgba(15,23,42,0.12)] lg:grid-cols-12">
        {/* Left Panel (Deep Slate Navy) */}
        <section className="flex flex-col justify-between gap-10 bg-[#0f172a] p-8 text-white md:p-10 lg:col-span-5">
          <div className="space-y-8">
            <Logo inverted />

            <div className="space-y-3">
              <h1 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                Welcome back to SobujBox
              </h1>
              <p className="text-sm leading-relaxed text-slate-300">
                Manage your seasonal harvest pre-orders, track cold-chain dispatch, or coordinate
                cooperative lots.
              </p>
            </div>
          </div>

          <div className="space-y-1.5 rounded-2xl border border-sky-400/30 bg-sky-500/15 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              64-District Cold Chain
            </p>
            <p className="text-xs leading-relaxed text-white/90">
              Every pre-order is protected by SSLCommerz escrow and verified at orchard dispatch.
            </p>
          </div>
        </section>

        {/* Right Panel (Pure White) */}
        <section className="space-y-6 bg-surface p-8 md:p-12 lg:col-span-7">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              Sign in
            </h2>
            <p className="text-xs text-muted">
              New here?{" "}
              <Link
                href="/register"
                className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                Create one
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-border bg-surface-muted py-3 pl-4 pr-11 text-sm text-foreground placeholder:text-muted focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute inset-y-0 right-3.5 flex items-center text-muted hover:text-foreground"
                >
                  {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-orange-500 py-3.5 text-sm font-bold text-white transition-colors hover:bg-orange-400 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={() => quickLogin("user")}
            className="flex w-full items-center justify-center gap-2.5 rounded-full border border-border bg-surface py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="space-y-3 rounded-2xl bg-surface-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Quick Preview Accounts
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickLogin("user")}
                className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:border-sky-500"
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() => quickLogin("operator", true)}
                className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:border-sky-500"
              >
                Operator Verified
              </button>
              <button
                type="button"
                onClick={() => quickLogin("operator", false)}
                className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:border-sky-500"
              >
                Operator Unverified
              </button>
              <button
                type="button"
                onClick={() => quickLogin("admin")}
                className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:border-sky-500"
              >
                Admin
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="py-20 text-center text-sm text-muted">Loading...</div>}>
      <LoginForm />
    </React.Suspense>
  );
}

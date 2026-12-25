"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Sprout } from "lucide-react";
import { toast } from "sonner";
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
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-sm lg:grid-cols-12">
        <div className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:col-span-5 lg:flex">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Sprout className="h-6 w-6" />
            </span>
            <h2 className="mt-6 text-3xl font-bold leading-tight">
              Welcome back to SobujBox
            </h2>
            <p className="mt-3 text-sm leading-relaxed opacity-85">
              Track your harvest pre-orders, manage cooperative batches, or verify new farmer
              groups across Bangladesh.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 text-xs leading-relaxed">
            <p className="font-semibold text-amber-300">Preview Mode Note</p>
            <p className="mt-1 opacity-90">
              Use the quick role buttons on the right to preview all three dashboards while the
              Express + BetterAuth backend is being wired.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-7">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Sign in</h1>
          <p className="mt-1.5 text-sm text-muted">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Create one
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground">Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-muted">
            <div className="h-px flex-1 bg-border" />
            <span>or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={() => quickLogin("user")}
            className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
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

          <div className="mt-6 rounded-xl border border-border bg-surface-muted/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Quick Preview Accounts
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickLogin("user")}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground hover:border-primary"
              >
                Buyer Dashboard
              </button>
              <button
                type="button"
                onClick={() => quickLogin("operator", true)}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground hover:border-primary"
              >
                Operator (Verified)
              </button>
              <button
                type="button"
                onClick={() => quickLogin("operator", false)}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground hover:border-primary"
              >
                Operator (Unverified)
              </button>
              <button
                type="button"
                onClick={() => quickLogin("admin")}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground hover:border-primary"
              >
                Admin Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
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

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, X } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/common/Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { ROLE_DASHBOARD_PATH } from "@/lib/constants";

export default function RegisterPage() {
  const router = useRouter();
  const { user, registerAccount } = useAuth();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPass, setShowPass] = React.useState(false);
  const [phone, setPhone] = React.useState("");
  const [district, setDistrict] = React.useState<string>("Dhaka");
  const [role, setRole] = React.useState<"user" | "operator">("user");
  const [farmName, setFarmName] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (user) router.replace(ROLE_DASHBOARD_PATH[user.role]);
  }, [user, router]);

  const rules = {
    length: password.length >= 6,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
  };
  const passValid = rules.length && rules.upper && rules.lower;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!passValid) {
      setError("Password must meet all requirements below.");
      return;
    }
    if (role === "operator" && !farmName.trim()) {
      setError("Farm / Cooperative name is required for Operator accounts.");
      return;
    }

    setLoading(true);
    const res = await registerAccount({
      name,
      email,
      password,
      phone,
      district,
      role,
      farmName: role === "operator" ? farmName : undefined,
    });
    setLoading(false);

    if (!res.ok || !res.user) {
      setError(res.error || "Registration failed.");
      toast.error(res.error || "Registration failed.");
      return;
    }

    toast.success("Account created successfully!");
    router.push(ROLE_DASHBOARD_PATH[res.user.role]);
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-surface-muted/70 px-4 py-12 sm:px-6 md:p-10">
      <main className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_20px_50px_rgba(15,23,42,0.12)] lg:grid-cols-12">
        {/* Left Panel */}
        <section className="flex flex-col justify-between gap-10 bg-[#0f172a] p-8 text-white md:p-10 lg:col-span-5">
          <div className="space-y-8">
            <Logo inverted />

            <div className="space-y-3">
              <h1 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                Join Bangladesh&apos;s direct harvest network
              </h1>
              <p className="text-sm leading-relaxed text-slate-300">
                Pre-order single-origin harvests directly from verified district cooperatives or
                list your orchard&apos;s seasonal batches.
              </p>
            </div>
          </div>

          <div className="space-y-1.5 rounded-2xl border border-sky-400/30 bg-sky-500/15 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Operator Verification
            </p>
            <p className="text-xs leading-relaxed text-white/90">
              Operator accounts start unverified until admin approval of cooperative credentials.
            </p>
          </div>
        </section>

        {/* Right Panel */}
        <section className="space-y-6 bg-surface p-8 md:p-10 lg:col-span-7">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              Create an account
            </h2>
            <p className="text-xs text-muted">
              Already registered?{" "}
              <Link
                href="/login"
                className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                Sign in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-foreground">Account Type</span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setRole("user")}
                  className={`rounded-2xl border p-3.5 text-left transition-colors ${
                    role === "user"
                      ? "border-2 border-sky-500 bg-sky-500/10"
                      : "border-border bg-surface hover:border-sky-500/60"
                  }`}
                >
                  <p className={`text-sm font-semibold ${role === "user" ? "text-sky-700 dark:text-sky-300" : "text-foreground"}`}>
                    User (Buyer)
                  </p>
                  <p className="text-xs text-muted">Pre-order &amp; track boxes</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("operator")}
                  className={`rounded-2xl border p-3.5 text-left transition-colors ${
                    role === "operator"
                      ? "border-2 border-sky-500 bg-sky-500/10"
                      : "border-border bg-surface hover:border-sky-500/60"
                  }`}
                >
                  <p className={`text-sm font-semibold ${role === "operator" ? "text-sky-700 dark:text-sky-300" : "text-foreground"}`}>
                    Operator (Farmer group)
                  </p>
                  <p className="text-xs text-muted">Publish &amp; dispatch lots</p>
                </button>
              </div>
            </div>

            {role === "operator" && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  Farm / Cooperative Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="e.g. Barind Mango Growers"
                  className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">Phone</label>
                <div className="flex overflow-hidden rounded-xl border border-border bg-surface-muted focus-within:ring-2 focus-within:ring-sky-500">
                  <span className="flex shrink-0 items-center border-r border-border bg-surface px-3 text-sm font-semibold text-muted">
                    +88
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                    placeholder="01712345678"
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-foreground focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-foreground">Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-border bg-surface-muted py-2.5 pl-4 pr-11 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute inset-y-0 right-3.5 flex items-center text-muted hover:text-foreground"
                >
                  {showPass ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {[
                  { ok: rules.length, label: "6+ chars" },
                  { ok: rules.upper, label: "One uppercase" },
                  { ok: rules.lower, label: "One lowercase" },
                ].map((r) => (
                  <span
                    key={r.label}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      r.ok
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                        : "bg-surface-muted text-muted"
                    }`}
                  >
                    {r.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                    {r.label}
                  </span>
                ))}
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
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

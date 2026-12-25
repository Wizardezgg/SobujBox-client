"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Sprout, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { ROLE_DASHBOARD_PATH } from "@/lib/constants";

export default function RegisterPage() {
  const router = useRouter();
  const { user, registerDemo } = useAuth();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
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
    const res = await registerDemo({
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
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-sm lg:grid-cols-12">
        <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:col-span-5 lg:flex">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Sprout className="h-6 w-6" />
            </span>
            <h2 className="mt-6 text-3xl font-bold leading-tight">
              Join Bangladesh&apos;s direct harvest network
            </h2>
            <p className="mt-3 text-sm leading-relaxed opacity-85">
              Buyers reserve fresh seasonal lots before picking. Farmer cooperatives get verified
              and sell straight to households at fair rates.
            </p>
          </div>
          <p className="text-xs opacity-75">
            Operator accounts start unverified until reviewed by an Admin.
          </p>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-7">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Create an account</h1>
          <p className="mt-1.5 text-sm text-muted">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Account Type Toggle */}
            <div>
              <label className="text-sm font-medium text-foreground">Account Type</label>
              <div className="mt-1.5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("user")}
                  className={`rounded-xl border p-3 text-left text-sm transition-colors ${
                    role === "user"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-foreground hover:bg-surface-muted"
                  }`}
                >
                  <p className="font-semibold">User (Buyer)</p>
                  <p className="mt-0.5 text-xs opacity-80">Pre-order fresh harvests</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("operator")}
                  className={`rounded-xl border p-3 text-left text-sm transition-colors ${
                    role === "operator"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-foreground hover:bg-surface-muted"
                  }`}
                >
                  <p className="font-semibold">Operator</p>
                  <p className="mt-0.5 text-xs opacity-80">Farmer group / seller</p>
                </button>
              </div>
            </div>

            {role === "operator" && (
              <div>
                <label className="text-sm font-medium text-foreground">
                  Farm / Cooperative Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="e.g. Barind Mango Growers"
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-foreground">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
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
                <label className="text-sm font-medium text-foreground">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {[
                  { ok: rules.length, label: "6+ characters" },
                  { ok: rules.upper, label: "One uppercase letter" },
                  { ok: rules.lower, label: "One lowercase letter" },
                ].map((r) => (
                  <span
                    key={r.label}
                    className={`inline-flex items-center gap-1 ${
                      r.ok ? "text-emerald-600 dark:text-emerald-400" : "text-muted"
                    }`}
                  >
                    {r.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                    {r.label}
                  </span>
                ))}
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
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

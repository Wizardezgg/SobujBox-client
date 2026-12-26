"use client";

import * as React from "react";
import { ShieldCheck, ShieldX } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { ROLE_LABELS } from "@/lib/constants";
import type { User } from "@/lib/types";

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = React.useState<"all" | "user" | "operator" | "admin">("all");
  const [users, setUsers] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    setLoading(true);
    const qs = roleFilter === "all" ? "" : `?role=${roleFilter}`;
    apiFetch<{ ok: boolean; users: User[] }>(`/api/admin/users${qs}`, { auth: true })
      .then((res) => setUsers(res.users || []))
      .catch((err) => toast.error((err as Error).message || "Could not load users."))
      .finally(() => setLoading(false));
  }, [roleFilter]);

  const toggleVerify = async (u: User) => {
    try {
      const res = await apiFetch<{ ok: boolean; user: User }>(
        `/api/admin/users/${u._id}/verify`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ isVerified: !u.isVerified }),
        }
      );
      setUsers((prev) => prev.map((item) => (item._id === u._id ? res.user : item)));
      toast.success(res.user.isVerified ? "Operator verified!" : "Operator unverified.");
    } catch (err) {
      toast.error((err as Error).message || "Failed to update verification.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-muted">
          Filter accounts by role and verify farmer cooperatives so they can publish batches.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "user", "operator", "admin"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRoleFilter(r)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
              roleFilter === r
                ? "bg-[#0f172a] text-white dark:bg-sky-500 dark:text-[#082f49]"
                : "border border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">District</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3">Verification</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-surface-muted/25">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/12 text-xs font-bold text-sky-700 dark:text-sky-300">
                          {u.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-medium text-foreground">{u.name}</p>
                          <p className="text-xs text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-foreground">{ROLE_LABELS[u.role]}</td>
                    <td className="px-5 py-3.5 text-muted">{u.district || "—"}</td>
                    <td className="px-5 py-3.5 text-muted">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      {u.role === "operator" ? (
                        <StatusBadge
                          status={u.isVerified ? "verified" : "pending"}
                          label={u.isVerified ? "Verified" : "Pending"}
                        />
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.role === "operator" && (
                        <button
                          type="button"
                          onClick={() => toggleVerify(u)}
                          className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                            u.isVerified
                              ? "border border-border text-foreground hover:bg-surface-muted"
                              : "bg-orange-500 text-white hover:bg-orange-400"
                          }`}
                        >
                          {u.isVerified ? (
                            <>
                              <ShieldX className="h-3.5 w-3.5" /> Unverify
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" /> Verify
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

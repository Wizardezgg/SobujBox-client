"use client";

import * as React from "react";
import { ShieldCheck, ShieldX } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { MOCK_USERS } from "@/lib/mock-data";
import { formatDate } from "@/lib/format";
import { ROLE_LABELS } from "@/lib/constants";
import type { User } from "@/lib/types";

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = React.useState<"all" | "user" | "operator" | "admin">("all");
  const [users, setUsers] = React.useState<User[]>(MOCK_USERS);

  const filtered = roleFilter === "all" ? users : users.filter((u) => u.role === roleFilter);

  const toggleVerify = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u._id === id ? { ...u, isVerified: !u.isVerified } : u))
    );
    toast.success("Operator verification status updated.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Manage Users</h1>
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
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize ${
              roleFilter === r
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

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
              {filtered.map((u) => (
                <tr key={u._id} className="hover:bg-surface-muted/25">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          u.image ||
                          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80"
                        }
                        alt={u.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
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
                        onClick={() => toggleVerify(u._id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${
                          u.isVerified
                            ? "border border-border text-foreground hover:bg-surface-muted"
                            : "bg-primary text-primary-foreground hover:bg-primary-hover"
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
    </div>
  );
}

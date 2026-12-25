"use client";

import * as React from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { ROLE_LABELS } from "@/lib/constants";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = React.useState(user?.name ?? "");
  const [image, setImage] = React.useState(user?.image ?? "");
  const [phone, setPhone] = React.useState(user?.phone ?? "");
  const [district, setDistrict] = React.useState(user?.district ?? "Dhaka");
  const [address, setAddress] = React.useState(user?.address ?? "");
  const [farmName, setFarmName] = React.useState(user?.farmName ?? "");

  React.useEffect(() => {
    if (user) {
      setName(user.name);
      setImage(user.image ?? "");
      setPhone(user.phone ?? "");
      setDistrict(user.district ?? "Dhaka");
      setAddress(user.address ?? "");
      setFarmName(user.farmName ?? "");
    }
  }, [user]);

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    updateProfile({
      name: name.trim(),
      image: image.trim() || undefined,
      phone: phone.trim(),
      district,
      address: address.trim(),
      ...(user.role === "operator" ? { farmName: farmName.trim() } : {}),
    });
    toast.success("Profile updated!");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Profile Settings</h1>
      <p className="mt-1 text-sm text-muted">
        Update your personal details. Email and role are managed securely by the system.
      </p>

      <form
        onSubmit={handleSave}
        className="mt-6 space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-4 border-b border-border pb-5">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-16 w-16 rounded-2xl object-cover border border-border"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground">
              {name.slice(0, 1).toUpperCase() || "U"}
            </div>
          )}
          <div>
            <p className="text-base font-semibold text-foreground">{user.name}</p>
            <p className="text-xs text-muted">{user.email}</p>
            <span className="mt-1 inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-foreground">Email (read-only)</label>
            <input
              type="email"
              value={user.email}
              readOnly
              className="mt-1.5 w-full rounded-lg border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-muted"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">Role (read-only)</label>
            <input
              type="text"
              value={ROLE_LABELS[user.role]}
              readOnly
              className="mt-1.5 w-full rounded-lg border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-muted"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-foreground">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-foreground">Photo URL (ImgBB)</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://i.ibb.co/..."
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

        {user.role === "operator" && (
          <div>
            <label className="text-sm font-medium text-foreground">Farm / Cooperative Name</label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="text-sm font-medium text-foreground">Address</label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

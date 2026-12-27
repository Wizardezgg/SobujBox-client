"use client";

import * as React from "react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { ROLE_LABELS } from "@/lib/constants";
import { uploadImageToImgBB } from "@/lib/imgbb";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = React.useState(user?.name ?? "");
  const [image, setImage] = React.useState(user?.image ?? "");
  const [phone, setPhone] = React.useState(user?.phone ?? "");
  const [district, setDistrict] = React.useState(user?.district ?? "Dhaka");
  const [address, setAddress] = React.useState(user?.address ?? "");
  const [farmName, setFarmName] = React.useState(user?.farmName ?? "");
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [image]);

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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Photo uploaded via ImgBB!");
    } catch (err) {
      toast.error((err as Error).message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    setSaving(true);
    const res = await updateProfile({
      name: name.trim(),
      image: image.trim(),
      phone: phone.trim(),
      district,
      address: address.trim(),
      ...(user.role === "operator" ? { farmName: farmName.trim() } : {}),
    });
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Could not update profile.");
      return;
    }
    toast.success("Profile updated!");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
        Profile Settings
      </h1>
      <p className="mt-1 text-sm text-muted">
        Update your personal details. Email and role are managed securely by the system.
      </p>

      <form
        onSubmit={handleSave}
        className="mt-6 space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-5 border-b border-border pb-6">
          {image && !imgError ? (
            <img
              src={image}
              alt={name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-20 w-20 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-border bg-surface-muted px-2 text-center text-xs font-medium text-muted">
              No photo yet
            </div>
          )}

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-sky-500 hover:bg-surface-muted">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
                ) : (
                  <Upload className="h-4 w-4 text-sky-600" />
                )}
                {uploading ? "Uploading..." : "Upload photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>

              {image && (
                <button
                  type="button"
                  onClick={() => {
                    setImage("");
                    setImgError(false);
                  }}
                  className="text-xs font-semibold text-muted transition-colors hover:text-rose-600"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-muted">
              Optional. Uploaded to ImgBB and shown in the navbar and dashboard.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-foreground">Full name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground">Phone</label>
            <div className="mt-1.5 flex overflow-hidden rounded-xl border border-border bg-background focus-within:border-sky-500">
              <span className="flex shrink-0 items-center border-r border-border bg-surface-muted px-3 text-sm font-semibold text-muted">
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-muted">Email</label>
            <input
              type="email"
              value={user.email}
              readOnly
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-muted"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted">Role</label>
            <div className="mt-2.5">
              <span className="inline-flex rounded-full bg-sky-500/12 px-3 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300">
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-foreground">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            >
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          {user.role === "operator" && (
            <div>
              <label className="text-xs font-semibold text-foreground">Farm / Cooperative name</label>
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Delivery address</label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-orange-500 px-7 py-2.5 text-sm font-bold text-[#0f172a] transition-colors hover:bg-orange-400 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

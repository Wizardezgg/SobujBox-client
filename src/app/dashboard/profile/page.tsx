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
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-center gap-4">
            {image ? (
              <img
                src={image}
                alt={name}
                className="h-16 w-16 rounded-2xl border border-border object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0f172a] text-xl font-bold text-white">
                {name.slice(0, 1).toUpperCase() || "U"}
              </div>
            )}
            <div>
              <p className="text-base font-semibold text-foreground">{user.name}</p>
              <p className="text-xs text-muted">{user.email}</p>
              <span className="mt-1 inline-flex rounded-full bg-sky-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-muted px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-sky-500">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
            ) : (
              <Upload className="h-4 w-4 text-sky-500" />
            )}
            {uploading ? "Uploading..." : "Upload Photo"}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-muted">Email (read-only)</label>
            <input
              type="email"
              value={user.email}
              readOnly
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-muted"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted">Role (read-only)</label>
            <input
              type="text"
              value={ROLE_LABELS[user.role]}
              readOnly
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-muted"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-foreground">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-foreground">Photo URL (ImgBB)</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://i.ibb.co/..."
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>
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
        </div>

        {user.role === "operator" && (
          <div>
            <label className="text-xs font-semibold text-foreground">Farm / Cooperative Name</label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-foreground">Address</label>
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
            className="rounded-full bg-orange-500 px-7 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-400 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

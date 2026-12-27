"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { Crop } from "@/lib/types";

export default function AddBatchPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [crops, setCrops] = React.useState<Crop[]>([]);

  const [cropId, setCropId] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [image, setImage] = React.useState("");
  const [district, setDistrict] = React.useState(user?.district ?? "Rajshahi");
  const [harvestDate, setHarvestDate] = React.useState("");
  const [totalKg, setTotalKg] = React.useState("");
  const [pricePerKg, setPricePerKg] = React.useState("");
  const [minOrderKg, setMinOrderKg] = React.useState("");
  const [deliveryCharge, setDeliveryCharge] = React.useState("120");
  const [generatingAI, setGeneratingAI] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    apiFetch<{ ok: boolean; crops: Crop[] }>("/api/crops?active=true")
      .then((res) => {
        setCrops(res.crops || []);
      })
      .catch((err) => toast.error((err as Error).message || "Could not load crops."));
  }, []);

  if (!user?.isVerified) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-600 dark:text-amber-400" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">Verification Required</h1>
        <p className="mt-2 text-sm text-muted">
          Your account is waiting for admin verification. You can create batches after you are
          verified.
        </p>
      </div>
    );
  }

  const selectedCrop = crops.find((c) => c._id === cropId);
  const previewImage = image.trim() || selectedCrop?.image || "";

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Batch image uploaded via ImgBB!");
    } catch (err) {
      toast.error((err as Error).message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!selectedCrop) {
      toast.error("Select a crop first.");
      return;
    }
    setGeneratingAI(true);
    try {
      const res = await apiFetch<{ ok: boolean; description: string }>(
        "/api/ai/description",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({
            cropName: selectedCrop.name,
            district,
            farmName: user.farmName,
            keywords: title.trim(),
          }),
        }
      );
      setDescription(res.description);
      toast.success("Gemini AI description generated!");
    } catch (err) {
      toast.error((err as Error).message || "Could not generate AI description.");
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalImage = image.trim() || selectedCrop?.image || "";
    if (!cropId || !title.trim() || !description.trim() || !finalImage || !harvestDate) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/batches", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          cropId,
          title: title.trim(),
          description: description.trim(),
          image: finalImage,
          district,
          harvestDate,
          totalKg: Number(totalKg),
          pricePerKg: Number(pricePerKg),
          minOrderKg: Number(minOrderKg),
          deliveryCharge: Number(deliveryCharge),
        }),
      });
      toast.success("Harvest batch published!");
      router.push("/dashboard/operator/my-batches");
    } catch (err) {
      toast.error((err as Error).message || "Could not publish batch.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          Add Harvest Batch
        </h1>
        <p className="mt-1 text-sm text-muted">
          List a new pre-order batch using an active crop from the catalog.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Batch Details Form */}
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-foreground">Crop</label>
              <select
                value={cropId}
                onChange={(e) => setCropId(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
              >
                <option value="">Choose a crop</option>
                {crops.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.category})
                  </option>
                ))}
              </select>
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

          <div>
            <label className="text-xs font-semibold text-foreground">Batch title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rajshahi Himsagar Mango"
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-foreground">Description</label>
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={generatingAI}
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-500/20 disabled:opacity-60 dark:text-sky-300"
              >
                {generatingAI ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {generatingAI ? "Writing..." : "Write with AI"}
              </button>
            </div>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Type a few notes (e.g. formalin-free, 20 kg crates), then press Write with AI"
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-foreground">Harvest date</label>
              <input
                type="date"
                required
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground">Total kg</label>
              <input
                type="number"
                required
                min={1}
                placeholder="e.g. 500"
                value={totalKg}
                onChange={(e) => setTotalKg(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-foreground">Price per kg (BDT)</label>
              <input
                type="number"
                required
                min={1}
                placeholder="e.g. 120"
                value={pricePerKg}
                onChange={(e) => setPricePerKg(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground">Minimum order (kg)</label>
              <input
                type="number"
                required
                min={1}
                placeholder="e.g. 5"
                value={minOrderKg}
                onChange={(e) => setMinOrderKg(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground">Delivery charge (BDT)</label>
              <input
                type="number"
                required
                min={0}
                value={deliveryCharge}
                onChange={(e) => setDeliveryCharge(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Right Column: Image Upload + Operator Info + Publish */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">Batch image</h2>
                <p className="mt-0.5 text-xs text-muted">
                  Optional. Defaults to the crop image.
                </p>
              </div>
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-sky-500 hover:bg-surface-muted">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" aria-hidden="true" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                )}
                {uploading ? "Uploading..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>

            {previewImage ? (
              <div className="flex h-52 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-muted p-2">
                <img
                  src={previewImage}
                  alt={title || selectedCrop?.name || "Batch preview"}
                  className="max-h-full w-auto max-w-full rounded-lg object-contain"
                />
              </div>
            ) : (
              <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-border bg-surface-muted text-xs font-medium text-muted">
                No image yet
              </div>
            )}

            {image && (
              <button
                type="button"
                onClick={() => setImage("")}
                className="text-xs font-semibold text-muted hover:text-rose-600"
              >
                Remove custom photo
              </button>
            )}
          </div>

          <div className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <h2 className="text-sm font-bold text-foreground">Listing summary</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-muted">Operator</label>
                <input
                  type="text"
                  readOnly
                  value={`${user.name}${user.farmName ? `, ${user.farmName}` : ""}`}
                  className="mt-1 w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs text-muted"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">Operator email</label>
                <input
                  type="email"
                  readOnly
                  value={user.email}
                  className="mt-1 w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs text-muted"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted">
              <span>{district}</span>
              <span className="font-bold tabular-nums text-foreground">
                {pricePerKg ? `${formatBDT(Number(pricePerKg))}/kg` : "Price not set"}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-[#0f172a] transition-colors hover:bg-orange-400 disabled:opacity-60"
            >
              {submitting ? "Creating batch..." : "Create batch"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

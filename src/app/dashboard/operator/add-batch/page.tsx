"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiFetch } from "@/lib/api";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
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
  const [totalKg, setTotalKg] = React.useState("500");
  const [pricePerKg, setPricePerKg] = React.useState("120");
  const [minOrderKg, setMinOrderKg] = React.useState("5");
  const [deliveryCharge, setDeliveryCharge] = React.useState("120");
  const [generatingAI, setGeneratingAI] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    apiFetch<{ ok: boolean; crops: Crop[] }>("/api/crops?active=true")
      .then((res) => {
        const list = res.crops || [];
        setCrops(list);
        if (list[0]) setCropId(list[0]._id);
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
    const selectedCrop = crops.find((c) => c._id === cropId);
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
            keywords: title,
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
    if (!cropId || !title.trim() || !description.trim() || !image.trim() || !harvestDate) {
      toast.error("Please fill in all fields including image and harvest date.");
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
          image: image.trim(),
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
      toast.error((err as Error).message || "Failed to create batch.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
        Add Harvest Batch
      </h1>
      <p className="mt-1 text-sm text-muted">
        Publish an upcoming harvest directly from{" "}
        <strong className="text-foreground">{user.farmName || user.name}</strong>.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-foreground">Crop (Active Only)</label>
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            >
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
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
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
          <label className="text-xs font-semibold text-foreground">Batch Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Rajshahi Himsagar Mango, Early Orchard Pick"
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
              className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3.5 py-1 text-xs font-semibold text-orange-700 hover:bg-orange-500/25 disabled:opacity-60 dark:text-orange-300"
            >
              {generatingAI ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {generatingAI ? "Writing..." : "Write with Gemini AI"}
            </button>
          </div>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe farm practice, ripeness, packing, and quality..."
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground">Batch Image (ImgBB)</label>
              <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-sky-600 hover:underline">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Uploading..." : "Upload File"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://i.ibb.co/..."
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground">Expected Harvest Date</label>
            <input
              type="date"
              value={harvestDate}
              onChange={(e) => setHarvestDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="text-xs font-semibold text-foreground">Total Kg</label>
            <input
              type="number"
              min={1}
              value={totalKg}
              onChange={(e) => setTotalKg(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground">Price / kg (BDT)</label>
            <input
              type="number"
              min={1}
              value={pricePerKg}
              onChange={(e) => setPricePerKg(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground">Min Order (kg)</label>
            <input
              type="number"
              min={1}
              value={minOrderKg}
              onChange={(e) => setMinOrderKg(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground">Delivery (BDT)</label>
            <input
              type="number"
              min={0}
              value={deliveryCharge}
              onChange={(e) => setDeliveryCharge(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting || uploading}
            className="rounded-full bg-orange-500 px-7 py-2.5 text-sm font-bold text-white hover:bg-orange-400 disabled:opacity-60"
          >
            {submitting ? "Publishing..." : "Publish Batch"}
          </button>
        </div>
      </form>
    </div>
  );
}

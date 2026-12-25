"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { MOCK_CROPS } from "@/lib/mock-data";

export default function AddBatchPage() {
  const router = useRouter();
  const { user } = useAuth();
  const activeCrops = MOCK_CROPS.filter((c) => c.isActive);

  const [cropId, setCropId] = React.useState(activeCrops[0]?._id ?? "");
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

  const handleGenerateDescription = () => {
    const selectedCrop = activeCrops.find((c) => c._id === cropId);
    setGeneratingAI(true);
    setTimeout(() => {
      setDescription(
        `Freshly harvested ${selectedCrop?.name ?? "seasonal produce"} grown directly by ${
          user.farmName || "our verified cooperative"
        } in ${district}. Hand-picked at peak maturity without chemical ripening, sorted carefully for size and quality, and packed in ventilated crates for safe doorstep delivery.`
      );
      setGeneratingAI(false);
      toast.success("AI draft description generated! (Preview mode)");
    }, 550);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !harvestDate) {
      toast.error("Please fill in title, description, and a future harvest date.");
      return;
    }
    if (new Date(harvestDate) <= new Date()) {
      toast.error("Harvest date must be in the future.");
      return;
    }
    toast.success("Harvest batch created as Open! (Preview mode)");
    router.push("/dashboard/operator/my-batches");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Add Harvest Batch</h1>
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
            <label className="text-sm font-medium text-foreground">Crop (Active Only)</label>
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            >
              {activeCrops.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.category})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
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
          <label className="text-sm font-medium text-foreground">Batch Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Rajshahi Himsagar Mango, Early Orchard Pick"
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-foreground">Description</label>
            <button
              type="button"
              onClick={handleGenerateDescription}
              disabled={generatingAI}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent/15 px-3 py-1 text-xs font-semibold text-accent hover:bg-accent/25 disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {generatingAI ? "Writing..." : "Write with Gemini AI"}
            </button>
          </div>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe farm practice, ripeness, packing, and quality..."
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-foreground">Batch Image URL (ImgBB)</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://i.ibb.co/..."
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">Expected Harvest Date</label>
            <input
              type="date"
              value={harvestDate}
              onChange={(e) => setHarvestDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="text-xs font-medium text-foreground">Total Kg</label>
            <input
              type="number"
              min={1}
              value={totalKg}
              onChange={(e) => setTotalKg(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-foreground">Price / kg (BDT)</label>
            <input
              type="number"
              min={1}
              value={pricePerKg}
              onChange={(e) => setPricePerKg(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-foreground">Min Order (kg)</label>
            <input
              type="number"
              min={1}
              value={minOrderKg}
              onChange={(e) => setMinOrderKg(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-foreground">Delivery (BDT)</label>
            <input
              type="number"
              min={0}
              value={deliveryCharge}
              onChange={(e) => setDeliveryCharge(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Publish Batch
          </button>
        </div>
      </form>
    </div>
  );
}

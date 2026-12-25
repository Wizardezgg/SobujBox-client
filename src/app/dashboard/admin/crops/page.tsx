"use client";

import * as React from "react";
import { Plus, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { CROP_CATEGORIES } from "@/lib/constants";
import { MOCK_BATCHES, MOCK_CROPS } from "@/lib/mock-data";
import type { Crop, CropCategory } from "@/lib/types";

export default function AdminCropsPage() {
  const [crops, setCrops] = React.useState<Crop[]>(MOCK_CROPS);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState<CropCategory>("Fruit");
  const [season, setSeason] = React.useState("");
  const [image, setImage] = React.useState("");

  const toggleActive = (id: string) => {
    setCrops((prev) =>
      prev.map((c) => (c._id === id ? { ...c, isActive: !c.isActive } : c))
    );
    toast.success("Crop status updated.");
  };

  const handleDelete = (crop: Crop) => {
    const used = MOCK_BATCHES.some((b) => b.cropId === crop._id);
    if (used) {
      toast.error(
        `"${crop.name}" is used by an existing batch and cannot be deleted. Deactivate it instead.`
      );
      return;
    }
    setCrops((prev) => prev.filter((c) => c._id !== crop._id));
    toast.success("Crop deleted.");
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !season.trim()) {
      toast.error("Name and season are required.");
      return;
    }
    setCrops((prev) => [
      {
        _id: `crop-${Date.now()}`,
        name: name.trim(),
        category,
        season: season.trim(),
        description: `${name.trim()} master crop entry.`,
        image:
          image.trim() ||
          "https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80",
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setName("");
    setSeason("");
    setImage("");
    setModalOpen(false);
    toast.success("New crop added!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Manage Crops</h1>
          <p className="mt-1 text-sm text-muted">
            Master crop catalog. Inactive crops cannot be selected for new harvest batches.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Add Crop
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Crop</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Season</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {crops.map((crop) => (
                <tr key={crop._id} className="hover:bg-surface-muted/25">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={crop.image}
                        alt={crop.name}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                      <span className="font-medium text-foreground">{crop.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-muted">{crop.category}</td>
                  <td className="px-5 py-3.5 text-muted">{crop.season}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={crop.isActive ? "active" : "inactive"} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleActive(crop._id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted"
                      >
                        <Power className="h-3.5 w-3.5" />
                        {crop.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(crop)}
                        aria-label={`Delete ${crop.name}`}
                        className="rounded-lg p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <h2 className="text-lg font-bold text-foreground">Add New Crop</h2>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Crop name (e.g. Fazli Mango)"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CropCategory)}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            >
              {CROP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              placeholder="Season (e.g. June to August)"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Image URL (optional)"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Save Crop
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

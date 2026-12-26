"use client";

import * as React from "react";
import { Plus, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { apiFetch } from "@/lib/api";
import { CROP_CATEGORIES } from "@/lib/constants";
import type { Crop, CropCategory } from "@/lib/types";

export default function AdminCropsPage() {
  const [crops, setCrops] = React.useState<Crop[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState<CropCategory>("Fruit");
  const [season, setSeason] = React.useState("");
  const [image, setImage] = React.useState("");
  const [description, setDescription] = React.useState("");

  React.useEffect(() => {
    apiFetch<{ ok: boolean; crops: Crop[] }>("/api/crops")
      .then((res) => setCrops(res.crops || []))
      .catch((err) => toast.error((err as Error).message || "Could not load crops."))
      .finally(() => setLoading(false));
  }, []);

  const toggleActive = async (crop: Crop) => {
    try {
      const res = await apiFetch<{ ok: boolean; crop: Crop }>(`/api/crops/${crop._id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ isActive: !crop.isActive }),
      });
      setCrops((prev) => prev.map((c) => (c._id === crop._id ? res.crop : c)));
      toast.success("Crop status updated.");
    } catch (err) {
      toast.error((err as Error).message || "Failed to update crop.");
    }
  };

  const handleDelete = async (crop: Crop) => {
    try {
      await apiFetch(`/api/crops/${crop._id}`, { method: "DELETE", auth: true });
      setCrops((prev) => prev.filter((c) => c._id !== crop._id));
      toast.success("Crop deleted.");
    } catch (err) {
      toast.error((err as Error).message || "Cannot delete crop.");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !season.trim() || !image.trim()) {
      toast.error("Name, season, and image URL are required.");
      return;
    }
    try {
      const res = await apiFetch<{ ok: boolean; crop: Crop }>("/api/crops", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          name: name.trim(),
          category,
          season: season.trim(),
          image: image.trim(),
          description: description.trim(),
        }),
      });
      setCrops((prev) => [res.crop, ...prev]);
      setName("");
      setSeason("");
      setImage("");
      setDescription("");
      setModalOpen(false);
      toast.success("New crop added!");
    } catch (err) {
      toast.error((err as Error).message || "Failed to create crop.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            Manage Crops
          </h1>
          <p className="mt-1 text-sm text-muted">
            Master crop catalog. Inactive crops cannot be selected for new harvest batches.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400"
        >
          <Plus className="h-4 w-4" />
          Add Crop
        </button>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
      ) : (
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
                          onClick={() => toggleActive(crop)}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-muted"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {crop.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(crop)}
                          aria-label={`Delete ${crop.name}`}
                          className="rounded-full p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-600"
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
      )}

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
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CropCategory)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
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
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Image URL (ImgBB or HTTPS URL)"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-400"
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

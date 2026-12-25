"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, RotateCcw, Search } from "lucide-react";
import { BatchCard } from "@/components/batch/BatchCard";
import { EmptyState } from "@/components/common/EmptyState";
import { CROP_CATEGORIES } from "@/lib/constants";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { MOCK_BATCHES } from "@/lib/mock-data";

const PAGE_SIZE = 9;

function BatchesCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const district = searchParams.get("district") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = React.useState(search);

  React.useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = React.useCallback(
    (patch: Record<string, string | number | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(patch).forEach(([key, val]) => {
        if (!val || val === "") next.delete(key);
        else next.set(key, String(val));
      });
      if (resetPage) next.set("page", "1");
      router.push(`/batches?${next.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  const filtered = React.useMemo(() => {
    let list = MOCK_BATCHES.filter((b) => b.status === "open");
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.cropName.toLowerCase().includes(q) ||
          b.farmName.toLowerCase().includes(q)
      );
    }
    if (category) {
      list = list.filter((b) => b.category === category);
    }
    if (district) {
      list = list.filter((b) => b.district === district);
    }

    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.pricePerKg - b.pricePerKg);
    else if (sort === "price-desc") sorted.sort((a, b) => b.pricePerKg - a.pricePerKg);
    else if (sort === "harvest-asc")
      sorted.sort(
        (a, b) => new Date(a.harvestDate).getTime() - new Date(b.harvestDate).getTime()
      );
    else
      sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    return sorted;
  }, [search, category, district, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasFilters = Boolean(search || category || district || sort !== "newest");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Verified Marketplace
        </p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Open Harvest Batches
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Search, filter by crop category or district, and compare upcoming harvest dates.
        </p>
      </div>

      {/* Filter Toolbar (URL-synced for server-side Challenge 1 & 3) */}
      <div className="mt-8 rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParams({ search: searchInput.trim() || null });
            }}
            className="relative lg:col-span-4"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search batch title or crop..."
              className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
            />
          </form>

          <select
            value={category}
            onChange={(e) => updateParams({ category: e.target.value || null })}
            aria-label="Filter by category"
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none lg:col-span-3"
          >
            <option value="">All Categories</option>
            {CROP_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={district}
            onChange={(e) => updateParams({ district: e.target.value || null })}
            aria-label="Filter by district"
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none lg:col-span-2"
          >
            <option value="">All Districts</option>
            {BANGLADESH_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            aria-label="Sort batches"
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none lg:col-span-3"
          >
            <option value="newest">Newest Listed</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="harvest-asc">Harvest Date: Soonest</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            Showing <strong className="text-foreground">{filtered.length}</strong> open{" "}
            {filtered.length === 1 ? "batch" : "batches"}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                router.push("/batches");
              }}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {paginated.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No matching harvest batches"
            description="Try clearing your search or choosing a different category or district."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  router.push("/batches");
                }}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                Show all open batches
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginated.map((batch, idx) => (
              <BatchCard key={batch._id} batch={batch} index={idx} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => updateParams({ page: safePage - 1 }, false)}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const num = idx + 1;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => updateParams({ page: num }, false)}
                    className={`h-9 w-9 rounded-lg text-sm font-medium transition-colors ${
                      num === safePage
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-surface text-foreground hover:bg-surface-muted"
                    }`}
                  >
                    {num}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => updateParams({ page: safePage + 1 }, false)}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BatchesPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-10 w-64 animate-pulse rounded-lg bg-surface-muted" />
        </div>
      }
    >
      <BatchesCatalog />
    </React.Suspense>
  );
}

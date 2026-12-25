"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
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
    <div className="min-h-[calc(100vh-5rem)] bg-surface-muted/70">
      <div className="mx-auto max-w-7xl space-y-10 px-4 pb-20 pt-12 sm:px-6 lg:px-8">
        {/* Catalog Header */}
        <header className="max-w-2xl space-y-3">
          <span className="inline-flex items-center rounded-full bg-sky-500/12 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            Verified Marketplace
          </span>
          <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-[2.625rem]">
            Open Harvests
          </h1>
          <p className="text-base text-muted sm:text-lg">
            Browse live pre-order lots directly from verified farmer cooperatives across 64
            districts of Bangladesh.
          </p>
        </header>

        {/* Floating Filter Toolbar Card */}
        <section aria-label="Filter harvest batches" className="space-y-3">
          <div className="rounded-3xl border border-border bg-surface p-4 shadow-[0_12px_32px_rgba(15,23,42,0.06)] dark:shadow-none">
            <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateParams({ search: searchInput.trim() || null });
                }}
                className="relative md:col-span-5"
              >
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search batch title or crop..."
                  className="w-full rounded-full border-0 bg-surface-muted py-3 pl-11 pr-4 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </form>

              <select
                value={category}
                onChange={(e) => updateParams({ category: e.target.value || null })}
                aria-label="Filter by category"
                className="w-full rounded-full border-0 bg-surface-muted px-4 py-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500 md:col-span-2"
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
                className="w-full rounded-full border-0 bg-surface-muted px-4 py-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500 md:col-span-3"
              >
                <option value="">All 64 Districts</option>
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
                className="w-full rounded-full border-0 bg-surface-muted px-4 py-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500 md:col-span-2"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low-High</option>
                <option value="price-desc">Price: High-Low</option>
                <option value="harvest-asc">Harvest Soonest</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between px-2 text-xs">
            <p className="tabular-nums text-muted">
              Showing <strong className="text-foreground">{filtered.length}</strong> open{" "}
              {filtered.length === 1 ? "batch" : "batches"}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  router.push("/batches");
                }}
                className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                Reset filters
              </button>
            )}
          </div>
        </section>

        {/* Results Grid */}
        {paginated.length === 0 ? (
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
                className="rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400"
              >
                Show all open batches
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {paginated.map((batch, idx) => (
                <BatchCard key={batch._id} batch={batch} index={idx} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav aria-label="Pagination" className="flex justify-center pt-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => updateParams({ page: safePage - 1 }, false)}
                    className="rounded-full px-4 py-2 text-xs font-semibold text-muted transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const num = idx + 1;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => updateParams({ page: num }, false)}
                        className={`h-9 w-9 rounded-full text-xs font-semibold tabular-nums transition-colors ${
                          num === safePage
                            ? "bg-orange-500 text-white"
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
                    className="rounded-full px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:text-sky-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>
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

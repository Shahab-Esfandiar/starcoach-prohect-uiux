"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { Hero3D } from "@/components/Hero3D";
import { ListingCard } from "@/components/ListingCard";
import { useCatalog } from "@/context/StoreProvider";
import { CATEGORIES, CATEGORY_MAP, CITIES } from "@/data/categories";
import {
  filterAndSortListings,
  hasActiveFilters,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from "@/lib/filters";
import { formatPersianNumber } from "@/lib/format";
import type {
  CategoryId,
  DeliveryMethod,
  ListingFilters,
  PreparationStatus,
  SortOption,
} from "@/lib/types";

const PAGE_SIZE = 16;

export function StorefrontClient() {
  const { listings } = useCatalog();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filters = useMemo(
    () => parseFiltersFromSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams]
  );

  const [searchInput, setSearchInput] = useState(filters.q);
  const deferredSearch = useDeferredValue(searchInput);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    filters.category,
    filters.city,
    filters.preparation,
    filters.delivery,
    filters.minPrice,
    filters.maxPrice,
    filters.negotiableOnly,
    filters.sort,
    deferredSearch,
  ]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of listings) {
      map[item.categoryId] = (map[item.categoryId] ?? 0) + 1;
    }
    return map;
  }, [listings]);

  const effectiveFilters = useMemo(
    () => ({ ...filters, q: deferredSearch }),
    [filters, deferredSearch]
  );

  const filteredListings = useMemo(
    () => filterAndSortListings(listings, effectiveFilters),
    [listings, effectiveFilters]
  );

  const visibleListings = useMemo(
    () => filteredListings.slice(0, visibleCount),
    [filteredListings, visibleCount]
  );

  const remainingCount = filteredListings.length - visibleListings.length;
  const filtersActive = hasActiveFilters(effectiveFilters);

  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];
    if (filters.q.trim()) {
      chips.push({
        key: "q",
        label: `جستجو: ${filters.q.trim()}`,
        onRemove: () => {
          setSearchInput("");
          updateFilters({ q: "" });
        },
      });
    }
    if (filters.category !== "all") {
      chips.push({
        key: "category",
        label: CATEGORY_MAP[filters.category]?.label ?? filters.category,
        onRemove: () => updateFilters({ category: "all" }),
      });
    }
    if (filters.city !== "all") {
      chips.push({
        key: "city",
        label: `شهر: ${filters.city}`,
        onRemove: () => updateFilters({ city: "all" }),
      });
    }
    if (filters.preparation !== "all") {
      chips.push({
        key: "preparation",
        label: filters.preparation === "ready" ? "آماده ارسال" : "سفارشی‌ساز",
        onRemove: () => updateFilters({ preparation: "all" }),
      });
    }
    if (filters.delivery !== "all") {
      chips.push({
        key: "delivery",
        label: filters.delivery === "pickup" ? "حضوری" : "ارسال",
        onRemove: () => updateFilters({ delivery: "all" }),
      });
    }
    if (filters.minPrice.trim()) {
      chips.push({
        key: "minPrice",
        label: `حداقل ${formatPersianNumber(Number(filters.minPrice) || 0)} تومان`,
        onRemove: () => updateFilters({ minPrice: "" }),
      });
    }
    if (filters.maxPrice.trim()) {
      chips.push({
        key: "maxPrice",
        label: `حداکثر ${formatPersianNumber(Number(filters.maxPrice) || 0)} تومان`,
        onRemove: () => updateFilters({ maxPrice: "" }),
      });
    }
    if (filters.negotiableOnly) {
      chips.push({
        key: "negotiable",
        label: "فقط توافقی",
        onRemove: () => updateFilters({ negotiableOnly: false }),
      });
    }
    return chips;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const panelFilterCount =
    (filters.city !== "all" ? 1 : 0) +
    (filters.preparation !== "all" ? 1 : 0) +
    (filters.delivery !== "all" ? 1 : 0) +
    (filters.minPrice.trim() ? 1 : 0) +
    (filters.maxPrice.trim() ? 1 : 0) +
    (filters.negotiableOnly ? 1 : 0);

  function updateFilters(patch: Partial<ListingFilters>) {
    const next: ListingFilters = { ...filters, ...patch };
    const qs = serializeFiltersToSearchParams(next).toString();
    router.replace(qs ? `/?${qs}` : "/", { scroll: false });
  }

  function handleSearchChange(value: string) {
    setSearchInput(value);
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      updateFilters({ q: value });
    }, 220);
  }

  function clearAllFilters() {
    setSearchInput("");
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    router.replace("/", { scroll: false });
  }

  const gridAnimKey = `${viewMode}-${filters.category}-${filters.sort}-${filters.city}-${filters.preparation}-${filters.delivery}-${filters.negotiableOnly}`;

  return (
    <>
      <Hero3D />

      <section id="showcase" className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 scroll-mt-20">
        {/* Top controls bar */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5 min-w-0">
              <h2 className="text-xl font-bold text-ink">ویترین آگهی‌ها</h2>
              <span className="text-xs text-ink-muted tabular-nums">
                {formatPersianNumber(filteredListings.length)} آگهی
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none sm:w-60">
                <Search
                  className="w-4 h-4 text-ink-muted absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="جستجو در عنوان یا فروشنده…"
                  aria-label="جستجو در ویترین"
                  className="w-full h-10 ps-9 pe-3 rounded-xl bg-surface border border-border text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                aria-controls="multi-facet-filters"
                className={`h-10 px-3.5 rounded-xl border text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${
                  filtersOpen || panelFilterCount > 0
                    ? "border-primary bg-primary-tint text-primary"
                    : "border-border bg-surface text-ink hover:bg-stone"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>فیلترها</span>
                {panelFilterCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-primary text-white text-[11px] font-semibold tabular-nums leading-none">
                    {formatPersianNumber(panelFilterCount)}
                  </span>
                )}
              </button>

              <label className="sr-only" htmlFor="sort-select">
                مرتب‌سازی
              </label>
              <select
                id="sort-select"
                value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value as SortOption })}
                className="h-10 px-3 rounded-xl bg-surface border border-border text-sm text-ink focus:border-primary focus:outline-none transition-colors"
              >
                <option value="newest">جدیدترین</option>
                <option value="price_asc">ارزان‌ترین</option>
                <option value="price_desc">گران‌ترین</option>
              </select>

              <div
                role="group"
                aria-label="حالت نمایش آگهی‌ها"
                className="inline-flex items-center rounded-xl border border-border bg-surface p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="چیدمان شبکه‌ای"
                  aria-pressed={viewMode === "grid"}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                    viewMode === "grid"
                      ? "bg-ink text-canvas"
                      : "text-ink-muted hover:text-ink hover:bg-stone"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="چیدمان لیستی"
                  aria-pressed={viewMode === "list"}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                    viewMode === "list"
                      ? "bg-ink text-canvas"
                      : "text-ink-muted hover:text-ink hover:bg-stone"
                  }`}
                >
                  <List className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Horizontal Category Pills */}
          <div
            role="group"
            aria-label="فیلتر دسته‌بندی"
            className="flex items-center gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap pb-1"
          >
            <button
              type="button"
              onClick={() => updateFilters({ category: "all" })}
              className={`shrink-0 h-9 px-3.5 rounded-xl text-xs font-medium border transition-colors tabular-nums ${
                filters.category === "all"
                  ? "bg-ink text-canvas border-ink"
                  : "bg-surface text-ink-body border-border hover:border-border-strong"
              }`}
            >
              همه ({formatPersianNumber(listings.length)})
            </button>
            {CATEGORIES.map((cat) => {
              const active = filters.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    updateFilters({ category: active ? "all" : (cat.id as CategoryId) })
                  }
                  className={`shrink-0 h-9 px-3.5 rounded-xl text-xs font-medium border transition-colors tabular-nums ${
                    active
                      ? "bg-ink text-canvas border-ink"
                      : "bg-surface text-ink-body border-border hover:border-border-strong"
                  }`}
                >
                  {cat.label} ({formatPersianNumber(categoryCounts[cat.id] ?? 0)})
                </button>
              );
            })}
          </div>

          {/* Smooth CSS Grid Accordion Multi-Facet Filter Panel */}
          <div
            id="multi-facet-filters"
            className="kb-accordion"
            data-open={filtersOpen}
          >
            <div className="kb-accordion-inner">
              <div className="rounded-2xl bg-surface border border-border p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                <div>
                  <label htmlFor="filter-city" className="block text-xs font-medium text-ink-muted mb-1">
                    شهر
                  </label>
                  <select
                    id="filter-city"
                    value={filters.city}
                    onChange={(e) => updateFilters({ city: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-sm text-ink"
                  >
                    <option value="all">همه شهرها</option>
                    {CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="filter-prep" className="block text-xs font-medium text-ink-muted mb-1">
                    وضعیت آماده‌سازی
                  </label>
                  <select
                    id="filter-prep"
                    value={filters.preparation}
                    onChange={(e) =>
                      updateFilters({ preparation: e.target.value as PreparationStatus | "all" })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-sm text-ink"
                  >
                    <option value="all">همه</option>
                    <option value="ready">آماده ارسال</option>
                    <option value="made_to_order">سفارشی‌ساز</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="filter-delivery" className="block text-xs font-medium text-ink-muted mb-1">
                    روش تحویل
                  </label>
                  <select
                    id="filter-delivery"
                    value={filters.delivery}
                    onChange={(e) =>
                      updateFilters({ delivery: e.target.value as DeliveryMethod | "all" })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-sm text-ink"
                  >
                    <option value="all">همه</option>
                    <option value="pickup">حضوری</option>
                    <option value="shipping">ارسال</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="filter-min" className="block text-xs font-medium text-ink-muted mb-1">
                    حداقل قیمت (تومان)
                  </label>
                  <input
                    id="filter-min"
                    type="text"
                    inputMode="numeric"
                    value={filters.minPrice}
                    onChange={(e) => updateFilters({ minPrice: e.target.value })}
                    placeholder="مثلاً ۱۰۰۰۰۰…"
                    className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-sm text-ink tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="filter-max" className="block text-xs font-medium text-ink-muted mb-1">
                    حداکثر قیمت (تومان)
                  </label>
                  <input
                    id="filter-max"
                    type="text"
                    inputMode="numeric"
                    value={filters.maxPrice}
                    onChange={(e) => updateFilters({ maxPrice: e.target.value })}
                    placeholder="مثلاً ۵۰۰۰۰۰…"
                    className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-sm text-ink tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.negotiableOnly}
                      onChange={(e) => updateFilters({ negotiableOnly: e.target.checked })}
                      className="w-4 h-4 accent-primary rounded"
                    />
                    فقط آگهی‌های توافقی
                  </label>
                  {filtersActive && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      پاک کردن فیلترها
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Removable Active Filter Chips */}
          {activeFilterChips.length > 0 && (
            <div className="animate-fade-rise flex flex-wrap items-center gap-2">
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="h-8 px-3 rounded-lg bg-surface border border-border hover:border-primary hover:text-primary text-xs font-medium text-ink inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
                </button>
              ))}
              {activeFilterChips.length > 1 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="h-8 px-2.5 text-xs font-medium text-primary hover:text-primary-hover"
                >
                  پاک کردن همه
                </button>
              )}
            </div>
          )}
        </div>

        {/* Listings grid / list with animated transitions */}
        {filteredListings.length === 0 ? (
          <div className="animate-fade-rise my-12 rounded-2xl border border-border bg-surface py-16 px-4 text-center space-y-3">
            <p className="text-base font-semibold text-ink">آگهی‌ای با این فیلترها پیدا نشد</p>
            <p className="text-sm text-ink-muted">
              فیلترها را ساده‌تر کنید یا عبارت جستجوی دیگری بنویسید.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors"
            >
              پاک کردن فیلترها
            </button>
          </div>
        ) : (
          <>
            <div
              key={gridAnimKey}
              className={`animate-fade-rise mt-6 ${
                viewMode === "list"
                  ? "flex flex-col gap-4 max-w-4xl"
                  : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
              }`}
            >
              {visibleListings.map((listing, idx) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  layout={viewMode}
                  priority={idx < 4}
                />
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="h-11 px-6 rounded-xl border border-border bg-surface hover:border-border-strong hover:bg-stone text-sm font-semibold text-ink transition-colors tabular-nums"
                >
                  نمایش {formatPersianNumber(remainingCount)} آگهی دیگر
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}

export function StorefrontFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="h-[72vh] rounded-2xl bg-stone/70 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-72 rounded-xl bg-stone/70 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

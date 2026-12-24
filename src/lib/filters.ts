import { CATEGORIES } from "@/data/categories";
import { normalizePersianDigits } from "@/lib/format";
import type {
  CategoryId,
  DeliveryMethod,
  Listing,
  ListingFilters,
  PreparationStatus,
  SortOption,
} from "@/lib/types";

const VALID_CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));

export const DEFAULT_FILTERS: ListingFilters = {
  q: "",
  category: "all",
  city: "all",
  preparation: "all",
  delivery: "all",
  minPrice: "",
  maxPrice: "",
  negotiableOnly: false,
  sort: "newest",
};

export function parseFiltersFromSearchParams(params: URLSearchParams): ListingFilters {
  const categoryRaw = params.get("category") ?? "all";
  const prepRaw = params.get("preparation") ?? "all";
  const deliveryRaw = params.get("delivery") ?? "all";
  const sortRaw = params.get("sort") ?? "newest";

  return {
    q: params.get("q") ?? "",
    category: VALID_CATEGORY_IDS.has(categoryRaw) ? (categoryRaw as CategoryId) : "all",
    city: params.get("city") || "all",
    preparation:
      prepRaw === "ready" || prepRaw === "made_to_order"
        ? (prepRaw as PreparationStatus)
        : "all",
    delivery:
      deliveryRaw === "pickup" || deliveryRaw === "shipping"
        ? (deliveryRaw as DeliveryMethod)
        : "all",
    minPrice: normalizePersianDigits(params.get("minPrice") ?? "").replace(/\D/g, ""),
    maxPrice: normalizePersianDigits(params.get("maxPrice") ?? "").replace(/\D/g, ""),
    negotiableOnly: params.get("negotiable") === "1",
    sort:
      sortRaw === "price_asc" || sortRaw === "price_desc" || sortRaw === "newest"
        ? (sortRaw as SortOption)
        : "newest",
  };
}

export function serializeFiltersToSearchParams(filters: ListingFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.category !== "all") params.set("category", filters.category);
  if (filters.city !== "all") params.set("city", filters.city);
  if (filters.preparation !== "all") params.set("preparation", filters.preparation);
  if (filters.delivery !== "all") params.set("delivery", filters.delivery);
  if (filters.minPrice.trim()) params.set("minPrice", filters.minPrice.trim());
  if (filters.maxPrice.trim()) params.set("maxPrice", filters.maxPrice.trim());
  if (filters.negotiableOnly) params.set("negotiable", "1");
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  return params;
}

export function hasActiveFilters(filters: ListingFilters): boolean {
  return (
    Boolean(filters.q.trim()) ||
    filters.category !== "all" ||
    filters.city !== "all" ||
    filters.preparation !== "all" ||
    filters.delivery !== "all" ||
    Boolean(filters.minPrice.trim()) ||
    Boolean(filters.maxPrice.trim()) ||
    filters.negotiableOnly ||
    filters.sort !== "newest"
  );
}

export function filterAndSortListings(listings: Listing[], filters: ListingFilters): Listing[] {
  const query = filters.q.trim().toLowerCase();
  const minVal = filters.minPrice ? Number(normalizePersianDigits(filters.minPrice).replace(/\D/g, "")) : null;
  const maxVal = filters.maxPrice ? Number(normalizePersianDigits(filters.maxPrice).replace(/\D/g, "")) : null;

  const filtered = listings.filter((item) => {
    if (query) {
      const haystack = `${item.title} ${item.description} ${item.sellerName} ${item.city} ${item.neighborhood ?? ""}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (filters.category !== "all" && item.categoryId !== filters.category) return false;
    if (filters.city !== "all" && item.city !== filters.city) return false;
    if (filters.preparation !== "all" && item.preparationStatus !== filters.preparation) return false;
    if (filters.delivery !== "all" && !item.deliveryMethods.includes(filters.delivery)) return false;
    if (filters.negotiableOnly && !item.isNegotiable) return false;

    if (minVal !== null && !Number.isNaN(minVal) && minVal > 0) {
      if (item.isNegotiable || item.priceToman === null || item.priceToman < minVal) return false;
    }
    if (maxVal !== null && !Number.isNaN(maxVal) && maxVal > 0) {
      if (item.isNegotiable || item.priceToman === null || item.priceToman > maxVal) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (filters.sort === "price_asc") {
    sorted.sort((a, b) => {
      if (a.priceToman === null && b.priceToman === null) return 0;
      if (a.priceToman === null) return 1;
      if (b.priceToman === null) return -1;
      return a.priceToman - b.priceToman;
    });
  } else if (filters.sort === "price_desc") {
    sorted.sort((a, b) => {
      if (a.priceToman === null && b.priceToman === null) return 0;
      if (a.priceToman === null) return 1;
      if (b.priceToman === null) return -1;
      return b.priceToman - a.priceToman;
    });
  } else {
    sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return sorted;
}

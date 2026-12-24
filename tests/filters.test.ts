import { describe, expect, it } from "vitest";
import { SEED_LISTINGS } from "@/data/seed";
import {
  DEFAULT_FILTERS,
  filterAndSortListings,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from "@/lib/filters";

describe("filters and URL serialization (AC5)", () => {
  it("filters by category, city, preparation, delivery, and search", () => {
    const result = filterAndSortListings(SEED_LISTINGS, {
      ...DEFAULT_FILTERS,
      category: "pickles-preserves",
      city: "رشت",
      preparation: "ready",
      delivery: "shipping",
      q: "انار",
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("kb-01");
  });

  it("sorts by price ascending placing negotiable items last", () => {
    const result = filterAndSortListings(SEED_LISTINGS, {
      ...DEFAULT_FILTERS,
      category: "pickles-preserves",
      sort: "price_asc",
    });

    expect(result[0].priceToman).toBe(165000);
    expect(result[result.length - 1].isNegotiable).toBe(true);
  });

  it("round-trips active filters through URLSearchParams", () => {
    const filters = {
      ...DEFAULT_FILTERS,
      q: "سفالی",
      category: "wood-pottery" as const,
      city: "اصفهان",
      preparation: "ready" as const,
      delivery: "shipping" as const,
      minPrice: "100000",
      maxPrice: "500000",
      sort: "price_desc" as const,
    };

    const params = serializeFiltersToSearchParams(filters);
    expect(parseFiltersFromSearchParams(params)).toEqual(filters);
  });
});

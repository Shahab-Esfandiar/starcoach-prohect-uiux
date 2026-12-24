import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { SEED_COMMENTS, SEED_LISTINGS } from "@/data/seed";

describe("seeded dataset (AC2, AC3)", () => {
  it("contains exactly 35 listings distributed unevenly across 8 categories", () => {
    expect(SEED_LISTINGS).toHaveLength(35);

    const counts: Record<string, number> = {};
    for (const item of SEED_LISTINGS) {
      counts[item.categoryId] = (counts[item.categoryId] ?? 0) + 1;
    }

    expect(counts).toEqual({
      "pickles-preserves": 6,
      "lavashak-snacks": 5,
      "sweets-desserts": 5,
      "home-meals": 4,
      jewelry: 5,
      "home-decor": 4,
      "knit-textile": 3,
      "wood-pottery": 3,
    });
  });

  it("includes long-text, negotiable, sold listings and >= 18 comments", () => {
    const longTitles = SEED_LISTINGS.filter(
      (l) => l.title.length >= 65 && l.title.length <= 80
    );
    const longDescriptions = SEED_LISTINGS.filter(
      (l) => l.description.length >= 600
    );
    const negotiable = SEED_LISTINGS.filter(
      (l) => l.isNegotiable && l.priceToman === null
    );
    const sold = SEED_LISTINGS.filter((l) => l.status === "sold");

    expect(longTitles.length).toBeGreaterThanOrEqual(3);
    expect(longDescriptions.length).toBeGreaterThanOrEqual(3);
    expect(negotiable).toHaveLength(3);
    expect(sold).toHaveLength(2);
    expect(SEED_COMMENTS.length).toBeGreaterThanOrEqual(18);
  });

  it("references existing local image files under public/images/listings/", () => {
    const publicRoot = path.resolve(process.cwd(), "public");
    for (const listing of SEED_LISTINGS) {
      expect(listing.images.length).toBeGreaterThanOrEqual(1);
      for (const imgPath of listing.images) {
        const diskPath = path.join(publicRoot, imgPath.replace(/^\//, ""));
        expect(fs.existsSync(diskPath), `Missing image: ${diskPath}`).toBe(true);
      }
    }
  });
});

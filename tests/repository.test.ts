import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_LISTINGS } from "@/data/seed";
import {
  addOrIncrementCartItem,
  buildOrderSummaryText,
  computeCartSubtotal,
  loadListings,
  MAX_CART_QUANTITY,
  resetDemoData,
  STORAGE_KEYS,
  StorageQuotaError,
  updateCartQuantity,
  writeJson,
} from "@/lib/repository";

describe("localStorage repository and cart rules (AC2, AC12, AC13, AC14)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("recovers gracefully from malformed JSON with corrupted=true", () => {
    window.localStorage.setItem(STORAGE_KEYS.listings, "{invalid-json");
    const result = loadListings();
    expect(result.corrupted).toBe(true);
    expect(result.data).toHaveLength(35);
  });

  it("recovers gracefully from valid non-array JSON with corrupted=true", () => {
    window.localStorage.setItem(STORAGE_KEYS.listings, "{}");
    const result = loadListings();
    expect(result.corrupted).toBe(true);
    expect(result.data).toHaveLength(35);
  });

  it("throws StorageQuotaError when QuotaExceededError occurs", () => {
    const domErr = new DOMException("Quota exceeded", "QuotaExceededError");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw domErr;
    });
    expect(() => writeJson(STORAGE_KEYS.listings, SEED_LISTINGS)).toThrow(
      StorageQuotaError
    );
  });

  it("caps cart quantity at 20 and ignores negotiable or sold listings", () => {
    const active = SEED_LISTINGS.find((l) => l.status === "active" && !l.isNegotiable)!;
    const negotiable = SEED_LISTINGS.find((l) => l.isNegotiable)!;
    const sold = SEED_LISTINGS.find((l) => l.status === "sold")!;

    let cart = addOrIncrementCartItem([], active);
    cart = addOrIncrementCartItem(cart, negotiable);
    cart = addOrIncrementCartItem(cart, sold);
    expect(cart).toHaveLength(1);

    cart = updateCartQuantity(cart, active.id, 99);
    expect(cart[0].quantity).toBe(MAX_CART_QUANTITY);
  });

  it("computes subtotal and seller-grouped order summary excluding sold items", () => {
    const active = SEED_LISTINGS[0];
    const sold = SEED_LISTINGS.find((l) => l.status === "sold")!;
    const cart = [
      { listingId: active.id, quantity: 2 },
      { listingId: sold.id, quantity: 1 },
    ];

    expect(computeCartSubtotal(cart, SEED_LISTINGS)).toBe((active.priceToman ?? 0) * 2);
    const summary = buildOrderSummaryText(cart, SEED_LISTINGS);
    expect(summary).toContain(active.sellerName);
    expect(summary).toContain(active.contact.phone);
    expect(summary).not.toContain(sold.title);
  });

  it("restores all 35 seeded listings on demo reset", () => {
    window.localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify([SEED_LISTINGS[0]]));
    const reset = resetDemoData();
    expect(reset.listings).toHaveLength(35);
    expect(loadListings().data).toHaveLength(35);
  });
});

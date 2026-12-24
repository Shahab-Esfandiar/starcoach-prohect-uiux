import { formatToman, formatPersianNumber } from "@/lib/format";
import { SEED_COMMENTS, SEED_LISTINGS } from "@/data/seed";
import type { CartItem, Comment, Listing, MemberSession } from "@/lib/types";

export const STORAGE_KEYS = {
  listings: "kb:v1:listings",
  comments: "kb:v1:comments",
  bookmarks: "kb:v1:bookmarks",
  cart: "kb:v1:cart",
  session: "kb:v1:session",
} as const;

export const MAX_CART_QUANTITY = 20;

export class StorageQuotaError extends Error {
  constructor() {
    super("حافظه مرورگر پر شده است؛ عکس کمتری انتخاب کنید یا داده‌ها را بازنشانی کنید");
    this.name = "StorageQuotaError";
  }
}

export interface LoadResult<T> {
  data: T;
  corrupted: boolean;
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(key: string, fallback: T): LoadResult<T> {
  const storage = getStorage();
  if (!storage) return { data: fallback, corrupted: false };
  const raw = storage.getItem(key);
  if (!raw) return { data: fallback, corrupted: false };
  try {
    const parsed = JSON.parse(raw) as T;
    return { data: parsed, corrupted: false };
  } catch {
    storage.removeItem(key);
    return { data: fallback, corrupted: true };
  }
}

export function writeJson<T>(key: string, value: T): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (
      err instanceof DOMException &&
      (err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED")
    ) {
      throw new StorageQuotaError();
    }
    throw err;
  }
}

export function isListingCartEligible(
  listing: Listing | undefined
): listing is Listing {
  return Boolean(
    listing &&
      listing.status === "active" &&
      !listing.isNegotiable &&
      listing.priceToman !== null
  );
}

export function computeRatingSummary(
  comments: Comment[],
  listingId: string
): { avg: number; count: number } | null {
  const rated = comments.filter(
    (c) => c.listingId === listingId && typeof c.rating === "number"
  );
  if (rated.length === 0) return null;
  const avg = rated.reduce((sum, c) => sum + (c.rating ?? 0), 0) / rated.length;
  return { avg, count: rated.length };
}

export function isSafeExternalUrl(raw?: string): boolean {
  if (!raw) return false;
  return /^https?:\/\//i.test(raw.trim());
}

export function loadListings(): LoadResult<Listing[]> {
  const result = readJson<Listing[]>(STORAGE_KEYS.listings, SEED_LISTINGS);
  if (!Array.isArray(result.data) || result.data.length === 0) {
    const storage = getStorage();
    if (storage && storage.getItem(STORAGE_KEYS.listings) !== null) {
      storage.removeItem(STORAGE_KEYS.listings);
      return { data: SEED_LISTINGS, corrupted: true };
    }
    return { data: SEED_LISTINGS, corrupted: result.corrupted };
  }
  return result;
}

export function saveListings(listings: Listing[]): void {
  writeJson(STORAGE_KEYS.listings, listings);
}

export function loadComments(): LoadResult<Comment[]> {
  const result = readJson<Comment[]>(STORAGE_KEYS.comments, SEED_COMMENTS);
  if (!Array.isArray(result.data)) {
    return { data: SEED_COMMENTS, corrupted: true };
  }
  return result;
}

export function saveComments(comments: Comment[]): void {
  writeJson(STORAGE_KEYS.comments, comments);
}

export function loadBookmarks(): LoadResult<string[]> {
  const result = readJson<string[]>(STORAGE_KEYS.bookmarks, []);
  if (!Array.isArray(result.data)) {
    return { data: [], corrupted: true };
  }
  return result;
}

export function saveBookmarks(bookmarks: string[]): void {
  writeJson(STORAGE_KEYS.bookmarks, bookmarks);
}

export function loadCart(): LoadResult<CartItem[]> {
  const result = readJson<CartItem[]>(STORAGE_KEYS.cart, []);
  if (!Array.isArray(result.data)) {
    return { data: [], corrupted: true };
  }
  return result;
}

export function saveCart(cart: CartItem[]): void {
  writeJson(STORAGE_KEYS.cart, cart);
}

export function loadSession(): LoadResult<MemberSession | null> {
  return readJson<MemberSession | null>(STORAGE_KEYS.session, null);
}

export function saveSession(session: MemberSession | null): void {
  const storage = getStorage();
  if (!storage) return;
  if (!session) {
    storage.removeItem(STORAGE_KEYS.session);
    return;
  }
  writeJson(STORAGE_KEYS.session, session);
}

export function resetDemoData(): { listings: Listing[]; comments: Comment[] } {
  saveListings(SEED_LISTINGS);
  saveComments(SEED_COMMENTS);
  saveBookmarks([]);
  saveCart([]);
  return { listings: SEED_LISTINGS, comments: SEED_COMMENTS };
}

export function addOrIncrementCartItem(cart: CartItem[], listing: Listing): CartItem[] {
  if (!isListingCartEligible(listing)) {
    return cart;
  }
  const existing = cart.find((item) => item.listingId === listing.id);
  if (!existing) {
    return [...cart, { listingId: listing.id, quantity: 1 }];
  }
  return cart.map((item) =>
    item.listingId === listing.id
      ? { ...item, quantity: Math.min(MAX_CART_QUANTITY, item.quantity + 1) }
      : item
  );
}

export function updateCartQuantity(
  cart: CartItem[],
  listingId: string,
  nextQty: number
): CartItem[] {
  if (nextQty <= 0) {
    return cart.filter((item) => item.listingId !== listingId);
  }
  const clamped = Math.min(MAX_CART_QUANTITY, nextQty);
  return cart.map((item) =>
    item.listingId === listingId ? { ...item, quantity: clamped } : item
  );
}

export function computeCartSubtotal(cart: CartItem[], listings: Listing[]): number {
  const listingMap = new Map(listings.map((l) => [l.id, l]));
  return cart.reduce((sum, item) => {
    const listing = listingMap.get(item.listingId);
    if (!isListingCartEligible(listing)) {
      return sum;
    }
    return sum + (listing.priceToman ?? 0) * item.quantity;
  }, 0);
}

export function buildOrderSummaryText(cart: CartItem[], listings: Listing[]): string {
  const listingMap = new Map(listings.map((l) => [l.id, l]));
  const grouped = new Map<
    string,
    { sellerName: string; phone: string; lines: string[]; subtotal: number }
  >();

  for (const item of cart) {
    const listing = listingMap.get(item.listingId);
    if (!isListingCartEligible(listing)) {
      continue;
    }
    const key = listing.contact.phone;
    const entry = grouped.get(key) ?? {
      sellerName: listing.sellerName,
      phone: listing.contact.phone,
      lines: [],
      subtotal: 0,
    };
    const rowTotal = (listing.priceToman ?? 0) * item.quantity;
    entry.lines.push(
      `- ${listing.title} (${formatPersianNumber(item.quantity)} عدد): ${formatToman(rowTotal)}`
    );
    entry.subtotal += rowTotal;
    grouped.set(key, entry);
  }

  if (grouped.size === 0) {
    return "آگهی فعالی در سبد خرید وجود ندارد.";
  }

  const sections: string[] = ["درخواست سفارش آزمایشی: خونه‌بازار"];
  let grandTotal = 0;

  for (const entry of grouped.values()) {
    sections.push(
      "",
      `فروشنده: ${entry.sellerName} (${entry.phone})`,
      ...entry.lines,
      `جمع این فروشنده: ${formatToman(entry.subtotal)}`
    );
    grandTotal += entry.subtotal;
  }

  sections.push("", `جمع کل سفارش: ${formatToman(grandTotal)}`);
  return sections.join("\n");
}

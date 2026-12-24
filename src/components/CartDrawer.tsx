"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Copy, Minus, Plus, Trash2, X } from "lucide-react";
import { useCatalog, useUi, useUser } from "@/context/StoreProvider";
import { formatPersianNumber, formatToman } from "@/lib/format";
import {
  buildOrderSummaryText,
  computeCartSubtotal,
  isListingCartEligible,
  MAX_CART_QUANTITY,
} from "@/lib/repository";

export function CartDrawer() {
  const { listings } = useCatalog();
  const { cart, setCartItemQuantity, removeCartItem, clearCart } = useUser();
  const { cartDrawerOpen, closeCartDrawer, showToast } = useUi();
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    if (!cartDrawerOpen) {
      setSummaryOpen(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCartDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartDrawerOpen, closeCartDrawer]);

  const listingMap = useMemo(
    () => new Map(listings.map((item) => [item.id, item])),
    [listings]
  );

  const subtotal = useMemo(() => computeCartSubtotal(cart, listings), [cart, listings]);
  const summaryText = useMemo(
    () => buildOrderSummaryText(cart, listings),
    [cart, listings]
  );
  const hasAvailableItems = subtotal > 0;

  if (!cartDrawerOpen) return null;

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
    showToast("خلاصه سفارش کپی شد");
  }

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeCartDrawer();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        className="animate-drawer-in w-full max-w-md h-full bg-surface border-s border-border shadow-2xl flex flex-col overscroll-contain"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-base font-semibold text-ink truncate">سبد خرید</h2>
            <span className="text-xs text-ink-muted tabular-nums">
              ({formatPersianNumber(cart.reduce((s, i) => s + i.quantity, 0))})
            </span>
          </div>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="بستن سبد خرید"
            className="min-w-[44px] min-h-[44px] -me-2 rounded-xl flex items-center justify-center text-ink-muted hover:bg-stone hover:text-ink"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm font-medium text-ink">سبد خرید خالی است</p>
              <Link
                href="/"
                onClick={closeCartDrawer}
                className="inline-flex h-10 px-4 items-center rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                مشاهده ویترین
              </Link>
            </div>
          ) : summaryOpen ? (
            <div className="animate-fade-rise space-y-4">
              <div className="rounded-xl bg-canvas border border-border p-4 space-y-2">
                <h3 className="text-sm font-semibold text-ink">خلاصه درخواست سفارش آزمایشی</h3>
                <p className="text-xs text-ink-muted">
                  این سفارش بدون درگاه پرداخت است. متن زیر را کپی کنید و از طریق اطلاعات تماس برای فروشنده بفرستید.
                </p>
                <pre className="whitespace-pre-wrap break-words text-xs leading-6 bg-surface border border-border rounded-lg p-3 text-ink font-sans tabular-nums">
                  {summaryText}
                </pre>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="h-11 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  کپی خلاصه سفارش
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSummaryOpen(false)}
                    className="flex-1 h-10 rounded-xl border border-border text-sm font-medium text-ink hover:bg-stone transition-colors"
                  >
                    بازگشت به سبد خرید
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      setSummaryOpen(false);
                    }}
                    className="h-10 px-3.5 rounded-xl border border-border bg-surface text-xs font-medium text-ink-muted hover:text-danger hover:border-danger/30 transition-colors"
                  >
                    خالی کردن سبد
                  </button>
                </div>
              </div>
            </div>
          ) : (
            cart.map((item) => {
              const listing = listingMap.get(item.listingId);
              const unavailable = !isListingCartEligible(listing);

              return (
                <div
                  key={item.listingId}
                  className={`flex gap-3 p-3 rounded-xl border ${
                    unavailable ? "border-danger/30 bg-danger/5" : "border-border bg-canvas/50"
                  }`}
                >
                  <div className="w-20 aspect-[4/3] rounded-lg overflow-hidden bg-stone shrink-0">
                    {listing?.images[0] && (
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      {listing ? (
                        <Link
                          href={`/listings/${listing.id}`}
                          onClick={closeCartDrawer}
                          className="text-sm font-medium text-ink line-clamp-2 hover:text-primary min-w-0 break-words"
                        >
                          {listing.title}
                        </Link>
                      ) : (
                        <span className="text-sm font-medium text-ink-muted">آگهی حذف شده</span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.listingId)}
                        aria-label="حذف از سبد خرید"
                        className="min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-ink-muted hover:text-danger hover:bg-danger/10 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    {listing && (
                      <span className="text-xs text-ink-muted truncate">
                        فروشنده: {listing.sellerName}
                      </span>
                    )}

                    {unavailable ? (
                      <div className="mt-1">
                        <span className="text-xs font-semibold text-danger">ناموجود</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 mt-auto pt-1 flex-wrap">
                        <div className="inline-flex items-center rounded-lg border border-border bg-surface">
                          <button
                            type="button"
                            onClick={() => setCartItemQuantity(item.listingId, item.quantity - 1)}
                            aria-label="کاهش تعداد"
                            className="w-10 h-10 flex items-center justify-center text-ink hover:bg-stone rounded-s-lg"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-ink tabular-nums">
                            {formatPersianNumber(item.quantity)}
                          </span>
                          <button
                            type="button"
                            disabled={item.quantity >= MAX_CART_QUANTITY}
                            onClick={() => setCartItemQuantity(item.listingId, item.quantity + 1)}
                            aria-label="افزایش تعداد"
                            className="w-10 h-10 flex items-center justify-center text-ink hover:bg-stone rounded-e-lg disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-ink tabular-nums">
                          {formatToman((listing.priceToman ?? 0) * item.quantity)}
                        </span>
                        {item.quantity >= MAX_CART_QUANTITY && (
                          <span className="w-full text-[11px] text-ink-muted">حداکثر ۲۰ عدد</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && !summaryOpen && (
          <div className="p-5 border-t border-border bg-canvas/70 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-ink-muted">جمع کل قابل سفارش</span>
              <span className="text-base font-bold text-ink tabular-nums">
                {formatToman(subtotal)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!hasAvailableItems}
                onClick={() => setSummaryOpen(true)}
                className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                ثبت درخواست سفارش آزمایشی
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="h-11 px-3.5 rounded-xl border border-border bg-surface text-xs font-medium text-ink-muted hover:text-danger hover:border-danger/30 transition-colors"
              >
                خالی کردن سبد
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

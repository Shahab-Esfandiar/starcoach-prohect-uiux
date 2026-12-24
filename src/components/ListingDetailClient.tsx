"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  ChevronRight,
  Copy,
  MapPin,
  Phone,
  Share2,
  ShoppingBag,
  Star,
} from "lucide-react";
import { CommentsSection } from "@/components/CommentsSection";
import { ListingCard } from "@/components/ListingCard";
import { PhotoGallery } from "@/components/PhotoGallery";
import { useStore } from "@/context/StoreProvider";
import { CATEGORY_MAP } from "@/data/categories";
import { computeRatingSummary, isSafeExternalUrl } from "@/lib/repository";
import {
  formatPersianDate,
  formatPersianNumber,
  formatPersianRating,
  formatPhoneDisplay,
  formatToman,
} from "@/lib/format";

interface ListingDetailClientProps {
  id: string;
}

export function ListingDetailClient({ id }: ListingDetailClientProps) {
  const {
    hydrated,
    listings,
    comments,
    bookmarks,
    session,
    toggleBookmark,
    addToCart,
    openCartDrawer,
    showToast,
  } = useStore();
  const [contactOpen, setContactOpen] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);

  const listing = useMemo(
    () => listings.find((item) => item.id === id),
    [listings, id]
  );

  const ratingSummary = useMemo(
    () => computeRatingSummary(comments, id),
    [comments, id]
  );

  const related = useMemo(() => {
    if (!listing) return [];
    return listings
      .filter(
        (item) =>
          item.id !== listing.id &&
          item.categoryId === listing.categoryId &&
          item.status === "active"
      )
      .slice(0, 4);
  }, [listings, listing]);

  if (!hydrated && !listing) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div className="h-4 w-48 rounded-lg bg-stone animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 xl:col-span-8 aspect-[4/3] rounded-2xl bg-stone animate-pulse" />
          <div className="lg:col-span-5 xl:col-span-4 h-72 rounded-2xl bg-stone animate-pulse" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="text-xl font-bold text-ink">آگهی مورد نظر پیدا نشد</h1>
        <p className="text-sm text-ink-muted">
          ممکن است این آگهی حذف شده باشد یا آدرس آن تغییر کرده باشد.
        </p>
        <Link
          href="/"
          className="inline-flex h-11 px-6 items-center rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
        >
          بازگشت به ویترین
        </Link>
      </div>
    );
  }

  const category = CATEGORY_MAP[listing.categoryId];
  const isBookmarked = bookmarks.includes(listing.id);
  const isOwner = session?.id === listing.ownerId;
  const isSold = listing.status === "sold";

  const socialLinks = [
    isSafeExternalUrl(listing.contact.whatsapp) && {
      label: "واتساپ",
      href: listing.contact.whatsapp!,
    },
    isSafeExternalUrl(listing.contact.telegram) && {
      label: "تلگرام",
      href: listing.contact.telegram!,
    },
    isSafeExternalUrl(listing.contact.eitaa) && {
      label: "ایتا",
      href: listing.contact.eitaa!,
    },
    isSafeExternalUrl(listing.contact.instagram) && {
      label: "اینستاگرام",
      href: listing.contact.instagram!,
    },
  ].filter(Boolean) as { label: string; href: string }[];

  function handleRevealContact() {
    setContactOpen(true);
    window.setTimeout(() => {
      contactRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  }

  async function handleCopyPhone() {
    try {
      await navigator.clipboard.writeText(listing!.contact.phone);
    } catch {
      // Clipboard fallback ignored
    }
    showToast("شماره تماس کپی شد");
  }

  async function handleShareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard fallback ignored
    }
    showToast("لینک آگهی کپی شد");
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="مسیر صفحه" className="flex items-center gap-1.5 text-xs text-ink-muted flex-wrap">
        <Link href="/" className="hover:text-primary">
          خونه‌بازار
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
        <Link href={`/?category=${listing.categoryId}#showcase`} className="hover:text-primary">
          {category?.label}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
        <span className="text-ink truncate max-w-[220px] sm:max-w-md">{listing.title}</span>
      </nav>

      {/* Main split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Gallery & Description */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6 min-w-0">
          <PhotoGallery images={listing.images} title={listing.title} isSold={isSold} />

          <article className="rounded-2xl bg-surface border border-border p-5 sm:p-6 space-y-5 min-w-0">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span
                  className={`px-2.5 py-1 rounded-lg font-medium ${
                    listing.preparationStatus === "ready"
                      ? "bg-secondary-tint text-secondary"
                      : "bg-primary-tint text-primary"
                  }`}
                >
                  {listing.preparationStatus === "ready" ? "آماده ارسال" : "سفارشی‌ساز"}
                </span>
                {listing.deliveryMethods.map((m) => (
                  <span
                    key={m}
                    className="px-2.5 py-1 rounded-lg bg-stone text-ink-body font-medium"
                  >
                    {m === "pickup" ? "حضوری" : "ارسال"}
                  </span>
                ))}
                {isSold && (
                  <span className="px-2.5 py-1 rounded-lg bg-ink text-canvas font-semibold">
                    فروخته‌شده
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-bold leading-9 text-ink break-words">
                {listing.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {listing.city}
                  {listing.neighborhood ? `، ${listing.neighborhood}` : ""}
                </span>
                <time>{formatPersianDate(listing.createdAt)}</time>
                {ratingSummary && (
                  <a
                    href="#comments"
                    className="inline-flex items-center gap-1 text-ink font-medium tabular-nums hover:text-primary"
                  >
                    <Star className="w-3.5 h-3.5 fill-star text-star" aria-hidden="true" />
                    {formatPersianRating(ratingSummary.avg)}
                    <span className="text-ink-muted font-normal">
                      ({formatPersianNumber(ratingSummary.count)} امتیاز)
                    </span>
                  </a>
                )}
              </div>
            </div>

            <div className="border-t border-border pt-5 space-y-2">
              <h2 className="text-sm font-semibold text-ink">توضیحات</h2>
              <p className="text-sm leading-8 text-ink-body whitespace-pre-line break-words">
                {listing.description}
              </p>
            </div>
          </article>

          <CommentsSection listing={listing} />
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-4 min-w-0">
          <div className="rounded-2xl bg-surface border border-border p-5 space-y-5">
            <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-border">
              <span className="text-sm text-ink-muted">قیمت</span>
              <span className="text-xl font-bold text-ink tabular-nums">
                {formatToman(listing.priceToman, listing.isNegotiable)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-full bg-stone text-ink font-semibold text-sm inline-flex items-center justify-center shrink-0"
                >
                  {listing.sellerName.trim().charAt(0) || "ف"}
                </span>
                <div className="min-w-0">
                  <div className="text-xs text-ink-muted">فروشنده</div>
                  <div className="font-semibold text-ink truncate mt-0.5">{listing.sellerName}</div>
                </div>
              </div>
              {isOwner && (
                <Link
                  href={`/listings/${listing.id}/edit`}
                  className="h-9 px-3 rounded-lg border border-border text-xs font-medium text-ink hover:bg-stone inline-flex items-center shrink-0"
                >
                  ویرایش آگهی
                </Link>
              )}
            </div>

            {/* Primary CTA: Seller Contact */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleRevealContact}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                اطلاعات تماس
              </button>

              {/* Secondary CTA: Cart / Inquiry / Sold */}
              {isSold ? (
                <button
                  type="button"
                  disabled
                  className="w-full h-11 rounded-xl bg-stone text-ink-muted text-sm font-medium cursor-not-allowed"
                >
                  فروخته‌شده
                </button>
              ) : listing.isNegotiable ? (
                <button
                  type="button"
                  onClick={handleRevealContact}
                  className="w-full h-11 rounded-xl border border-border bg-surface hover:bg-stone text-ink text-sm font-medium transition-colors"
                >
                  استعلام قیمت از فروشنده
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    addToCart(listing);
                    openCartDrawer();
                  }}
                  className="w-full h-11 rounded-xl border border-border bg-surface hover:bg-stone text-ink text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4 text-primary" aria-hidden="true" />
                  افزودن به سبد خرید
                </button>
              )}
            </div>

            {/* Revealed Contact Panel with smooth accordion */}
            <div ref={contactRef} className="kb-accordion" data-open={contactOpen}>
              <div className="kb-accordion-inner">
                <div className="rounded-xl bg-canvas border border-border p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={`tel:${listing.contact.phone}`}
                      dir="ltr"
                      className="text-base font-bold text-ink tabular-nums hover:text-primary"
                    >
                      {formatPhoneDisplay(listing.contact.phone)}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="h-9 px-3 rounded-lg bg-primary text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-primary-hover transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      کپی
                    </button>
                  </div>

                  {socialLinks.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                      {socialLinks.map((social) => (
                        <a
                          key={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-8 px-3 rounded-lg bg-secondary-tint text-secondary text-xs font-medium inline-flex items-center hover:bg-secondary/15 transition-colors"
                        >
                          {social.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => toggleBookmark(listing.id)}
                className={`h-10 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                  isBookmarked
                    ? "border-primary bg-primary-tint text-primary"
                    : "border-border bg-surface text-ink hover:bg-stone"
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${isBookmarked ? "fill-primary" : ""}`}
                  aria-hidden="true"
                />
                {isBookmarked ? "نشان‌شده" : "نشان‌کردن"}
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                className="h-10 rounded-xl border border-border bg-surface hover:bg-stone text-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                کپی لینک
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Listings */}
      {related.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-border">
          <h2 className="text-lg font-bold text-ink">آگهی‌های مشابه</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Contact Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/98 backdrop-blur-sm border-t border-border px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRevealContact}
            className="flex-1 h-12 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            اطلاعات تماس
          </button>
          {!isSold && !listing.isNegotiable && (
            <button
              type="button"
              onClick={() => {
                addToCart(listing);
                openCartDrawer();
              }}
              aria-label="افزودن به سبد خرید"
              className="h-12 px-4 rounded-xl border border-border bg-surface text-ink inline-flex items-center justify-center"
            >
              <ShoppingBag className="w-5 h-5 text-primary" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

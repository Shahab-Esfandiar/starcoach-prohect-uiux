"use client";

import { memo } from "react";
import Link from "next/link";
import { Bookmark, MapPin } from "lucide-react";
import { useUser } from "@/context/StoreProvider";
import { CATEGORY_MAP } from "@/data/categories";
import { formatToman } from "@/lib/format";
import type { Listing } from "@/lib/types";

interface ListingCardProps {
  listing: Listing;
  preview?: boolean;
  layout?: "grid" | "list";
  priority?: boolean;
}

function getSellerInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0) : "ف";
}

function ListingCardInner({
  listing,
  preview = false,
  layout = "grid",
  priority = false,
}: ListingCardProps) {
  const { bookmarks, toggleBookmark } = useUser();
  const isBookmarked = bookmarks.includes(listing.id);
  const category = CATEGORY_MAP[listing.categoryId];

  const deliveryLabel =
    listing.deliveryMethods.length === 2
      ? "حضوری و ارسال"
      : listing.deliveryMethods[0] === "pickup"
      ? "حضوری"
      : "ارسال";

  const isList = layout === "list" && !preview;

  const content = (
    <>
      <div
        className={`relative bg-stone overflow-hidden shrink-0 ${
          isList ? "w-32 sm:w-52 aspect-[4/3]" : "aspect-[4/3] w-full"
        }`}
      >
        {listing.images[0] ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            width={400}
            height={300}
            loading={preview || priority ? "eager" : "lazy"}
            decoding="async"
            className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
              listing.status === "sold" ? "opacity-65 grayscale-[30%]" : ""
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-ink-muted">
            بدون تصویر
          </div>
        )}

        {listing.status === "sold" && (
          <span className="absolute top-2.5 start-2.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-ink text-canvas">
            فروخته‌شده
          </span>
        )}

        {!preview && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleBookmark(listing.id);
            }}
            aria-label={isBookmarked ? "حذف از نشان‌شده‌ها" : "نشان‌کردن آگهی"}
            className="absolute top-1.5 end-1.5 min-w-[40px] min-h-[40px] rounded-xl bg-surface/92 border border-border/80 flex items-center justify-center text-ink hover:text-primary transition-colors z-10"
          >
            <Bookmark
              className={`w-4 h-4 ${isBookmarked ? "fill-primary text-primary" : ""}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col gap-2 flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
          <span className="truncate">{category?.label ?? "سایر"}</span>
          {listing.preparationStatus === "made_to_order" && (
            <span className="shrink-0 px-2 py-0.5 rounded-md font-medium bg-primary-tint text-primary">
              سفارشی‌ساز
            </span>
          )}
        </div>

        <h3
          className={`font-semibold text-ink leading-6 min-w-0 break-words ${
            isList ? "text-sm sm:text-base line-clamp-2" : "text-sm line-clamp-2"
          }`}
        >
          {listing.title || "عنوان آگهی"}
        </h3>

        {isList && listing.description && (
          <p className="hidden sm:block text-xs leading-6 text-ink-muted line-clamp-2 break-words">
            {listing.description}
          </p>
        )}

        <div className="flex items-center gap-2 text-xs text-ink-muted min-w-0">
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-full bg-stone text-ink font-semibold text-[10px] inline-flex items-center justify-center shrink-0"
          >
            {getSellerInitial(listing.sellerName)}
          </span>
          <span className="truncate">{listing.sellerName}</span>
          <span aria-hidden="true" className="text-border-strong">·</span>
          <span className="shrink-0">{deliveryLabel}</span>
        </div>

        <div className="mt-auto pt-2 border-t border-border/70 flex items-baseline justify-between gap-2 min-w-0">
          <span
            className={`text-sm font-semibold tabular-nums truncate ${
              listing.isNegotiable ? "text-primary" : "text-ink"
            }`}
          >
            {formatToman(listing.priceToman, listing.isNegotiable)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-ink-muted shrink-0 max-w-[42%]">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{listing.city || "شهر"}</span>
          </span>
        </div>
      </div>
    </>
  );

  if (preview) {
    return (
      <article className="group rounded-xl bg-surface border border-border overflow-hidden flex flex-col h-full min-w-0">
        {content}
      </article>
    );
  }

  return (
    <Link
      href={`/listings/${listing.id}`}
      className={`group rounded-xl bg-surface border border-border hover:border-border-strong hover:shadow-sm overflow-hidden flex h-full min-w-0 transition-[border-color,box-shadow] duration-200 ${
        isList ? "flex-row" : "flex-col kb-card-cv"
      }`}
    >
      {content}
    </Link>
  );
}

export const ListingCard = memo(ListingCardInner);

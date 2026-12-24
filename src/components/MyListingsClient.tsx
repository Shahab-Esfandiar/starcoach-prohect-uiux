"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogOut, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import { useStore } from "@/context/StoreProvider";
import { formatToman } from "@/lib/format";

export function MyListingsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    hydrated,
    listings,
    bookmarks,
    session,
    openAuthModal,
    signOut,
    toggleListingStatus,
    deleteListing,
    resetDemoData,
  } = useStore();

  const tab = searchParams.get("tab") === "bookmarks" ? "bookmarks" : "listings";
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const myListings = useMemo(
    () => (session ? listings.filter((item) => item.ownerId === session.id) : []),
    [listings, session]
  );

  const bookmarkedListings = useMemo(
    () => listings.filter((item) => bookmarks.includes(item.id)),
    [listings, bookmarks]
  );

  if (!hydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <div className="h-20 rounded-2xl bg-stone animate-pulse" />
        <div className="h-10 w-64 rounded-xl bg-stone animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 rounded-xl bg-stone animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="rounded-2xl bg-surface border border-border p-8 space-y-4">
          <h1 className="text-xl font-bold text-ink">برای مشاهده حساب کاربری وارد شوید</h1>
          <p className="text-sm text-ink-muted">
            آگهی‌های ثبت‌شده و نشان‌شده‌های شما پس از ورود در این صفحه نمایش داده می‌شوند.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal()}
            className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
          >
            ورود به حساب
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
      <div className="rounded-2xl bg-surface border border-border p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-ink truncate">{session.name}</h1>
          <p className="text-xs text-ink-muted mt-1 tabular-nums" dir="ltr">
            {session.phone}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="h-10 px-3.5 rounded-xl border border-border bg-canvas hover:bg-stone text-xs font-medium text-ink inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            بازنشانی داده‌های نمونه
          </button>
          <button
            type="button"
            onClick={signOut}
            className="h-10 px-3.5 rounded-xl border border-border bg-surface hover:bg-stone text-xs font-medium text-ink-muted inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            خروج
          </button>
        </div>
      </div>

      {confirmReset && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="rounded-2xl border border-danger/30 bg-danger/5 p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm text-ink">
            همه تغییرات محلی پاک شده و ۳۵ آگهی اولیه بازگردانده می‌شوند. ادامه می‌دهید؟
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setConfirmReset(false);
              }}
              className="h-9 px-4 rounded-lg bg-danger text-white text-xs font-semibold"
            >
              تایید بازنشانی
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-9 px-4 rounded-lg border border-border bg-surface text-xs font-medium text-ink"
            >
              انصراف
            </button>
          </div>
        </div>
      )}

      {/* URL-synced tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => router.replace("/my-listings", { scroll: false })}
          className={`h-10 px-4 rounded-xl text-sm font-medium transition-colors ${
            tab === "listings"
              ? "bg-ink text-canvas"
              : "bg-surface border border-border text-ink hover:bg-stone"
          }`}
        >
          آگهی‌های من
        </button>
        <button
          type="button"
          onClick={() => router.replace("/my-listings?tab=bookmarks", { scroll: false })}
          className={`h-10 px-4 rounded-xl text-sm font-medium transition-colors ${
            tab === "bookmarks"
              ? "bg-ink text-canvas"
              : "bg-surface border border-border text-ink hover:bg-stone"
          }`}
        >
          نشان‌شده‌ها
        </button>
      </div>

      {tab === "listings" ? (
        myListings.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface py-16 px-4 text-center space-y-3">
            <p className="text-base font-semibold text-ink">هنوز آگهی ثبت نکرده‌اید</p>
            <Link
              href="/new"
              className="inline-flex h-10 px-5 items-center rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover"
            >
              ثبت آگهی
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {myListings.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-surface border border-border p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <Link
                  href={`/listings/${item.id}`}
                  className="w-full sm:w-28 aspect-[4/3] rounded-xl overflow-hidden bg-stone shrink-0"
                >
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/listings/${item.id}`}
                    className="text-base font-semibold text-ink hover:text-primary line-clamp-1"
                  >
                    {item.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
                    <span>{formatToman(item.priceToman, item.isNegotiable)}</span>
                    {item.status === "sold" && (
                      <span className="px-2 py-0.5 rounded-md font-medium bg-stone text-ink">
                        فروخته‌شده
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/listings/${item.id}/edit`}
                    className="h-10 px-3.5 rounded-lg border border-border bg-canvas hover:bg-stone text-xs font-medium text-ink inline-flex items-center gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    ویرایش
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleListingStatus(item.id)}
                    className="h-10 px-3.5 rounded-lg border border-border bg-canvas hover:bg-stone text-xs font-medium text-ink"
                  >
                    {item.status === "active" ? "فروخته‌شده" : "فعال‌سازی"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label="حذف آگهی"
                    className="h-10 px-3.5 rounded-lg border border-border bg-surface hover:bg-danger/10 text-danger text-xs inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : bookmarkedListings.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface py-16 px-4 text-center space-y-3">
          <p className="text-base font-semibold text-ink">آگهی نشان‌شده‌ای ندارید</p>
          <Link
            href="/"
            className="inline-flex h-10 px-5 items-center rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover"
          >
            گشتن در ویترین
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {bookmarkedListings.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}

      {confirmDeleteId && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setConfirmDeleteId(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="animate-dialog-in w-full max-w-sm rounded-2xl bg-surface border border-border p-6 space-y-4 shadow-xl"
          >
            <h2 id="delete-dialog-title" className="text-base font-bold text-ink">
              حذف آگهی
            </h2>
            <p className="text-sm text-ink-muted">
              این آگهی و دیدگاه‌های آن حذف می‌شوند. آیا مطمئن هستید؟
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="h-10 px-4 rounded-xl border border-border bg-surface text-sm font-medium text-ink hover:bg-stone"
              >
                لغو
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteListing(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="h-10 px-4 rounded-xl bg-danger text-white text-sm font-semibold"
              >
                تایید حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

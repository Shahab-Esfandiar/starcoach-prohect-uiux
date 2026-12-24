"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ListingForm } from "@/components/ListingForm";
import { useStore } from "@/context/StoreProvider";

export default function EditListingPage() {
  const params = useParams<{ id: string }>();
  const { hydrated, listings, session, openAuthModal } = useStore();

  if (!hydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <div className="h-8 w-44 rounded-lg bg-stone animate-pulse" />
        <div className="h-96 rounded-2xl bg-stone animate-pulse" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="rounded-2xl bg-surface border border-border p-8 space-y-4">
          <h1 className="text-xl font-bold text-ink">برای ویرایش آگهی وارد شوید</h1>
          <p className="text-sm text-ink-muted">
            ورود آزمایشی با شماره موبایل و کد ۱۲۳۴ یا یک کلیک انجام می‌شود.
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

  const existing = listings.find((item) => item.id === params.id);

  if (!existing) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-ink">آگهی مورد نظر پیدا نشد</h1>
        <Link
          href="/"
          className="inline-flex h-10 px-5 items-center rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-hover"
        >
          بازگشت به ویترین
        </Link>
      </div>
    );
  }

  return <ListingForm mode="edit" existingListing={existing} />;
}

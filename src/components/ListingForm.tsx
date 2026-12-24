"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImagePlus, Trash2 } from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import { useStore } from "@/context/StoreProvider";
import { CATEGORIES, CITIES, SAMPLE_PHOTOS } from "@/data/categories";
import { normalizePersianDigits } from "@/lib/format";
import { compressImageFile } from "@/lib/imageCompression";
import { StorageQuotaError } from "@/lib/repository";
import type {
  CategoryId,
  DeliveryMethod,
  Listing,
  ListingFormInput,
  PreparationStatus,
} from "@/lib/types";
import {
  type FieldErrors,
  MAX_IMAGES,
  validateImageFile,
  validateListingInput,
} from "@/lib/validation";

interface ListingFormProps {
  mode: "create" | "edit";
  existingListing?: Listing;
}

export function ListingForm({ mode, existingListing }: ListingFormProps) {
  const router = useRouter();
  const { session, openAuthModal, createListing, updateListing, showToast } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [input, setInput] = useState<ListingFormInput>(() => ({
    title: existingListing?.title ?? "",
    description: existingListing?.description ?? "",
    categoryId: existingListing?.categoryId ?? "",
    priceToman: existingListing?.priceToman ? String(existingListing.priceToman) : "",
    isNegotiable: existingListing?.isNegotiable ?? false,
    preparationStatus: existingListing?.preparationStatus ?? "ready",
    deliveryMethods: existingListing?.deliveryMethods ?? ["pickup", "shipping"],
    city: existingListing?.city ?? "تهران",
    neighborhood: existingListing?.neighborhood ?? "",
    sellerName: existingListing?.sellerName ?? session?.name ?? "",
    phone: existingListing?.contact.phone ?? session?.phone ?? "",
    whatsapp: existingListing?.contact.whatsapp ?? "",
    telegram: existingListing?.contact.telegram ?? "",
    eitaa: existingListing?.contact.eitaa ?? "",
    instagram: existingListing?.contact.instagram ?? "",
    images: existingListing?.images ?? [],
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!session || mode !== "create") return;
    setInput((prev) => ({
      ...prev,
      sellerName: prev.sellerName || session.name,
      phone: prev.phone || session.phone,
    }));
  }, [session, mode]);

  const previewListing = useMemo<Listing>(() => {
    const rawPrice = Number(normalizePersianDigits(input.priceToman).replace(/[,٬\s]/g, ""));
    return {
      id: existingListing?.id ?? "preview",
      ownerId: session?.id ?? "preview",
      title: input.title || "عنوان آگهی شما",
      description: input.description || "",
      categoryId: (input.categoryId || "pickles-preserves") as CategoryId,
      priceToman: input.isNegotiable || Number.isNaN(rawPrice) || rawPrice <= 0 ? null : rawPrice,
      isNegotiable: input.isNegotiable,
      preparationStatus: (input.preparationStatus || "ready") as PreparationStatus,
      deliveryMethods: input.deliveryMethods.length > 0 ? input.deliveryMethods : ["shipping"],
      city: input.city || "تهران",
      neighborhood: input.neighborhood || undefined,
      sellerName: input.sellerName || session?.name || "فروشنده",
      contact: { phone: input.phone || "09120000000" },
      images: input.images,
      status: existingListing?.status ?? "active",
      createdAt: existingListing?.createdAt ?? new Date().toISOString(),
    };
  }, [existingListing, input, session]);

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="rounded-2xl bg-surface border border-border p-8 space-y-4">
          <h1 className="text-xl font-bold text-ink">
            {mode === "create" ? "برای ثبت آگهی وارد شوید" : "برای ویرایش آگهی وارد شوید"}
          </h1>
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

  if (mode === "edit" && existingListing && existingListing.ownerId !== session.id) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="rounded-2xl bg-surface border border-border p-8 space-y-4">
          <h1 className="text-xl font-bold text-ink">فقط صاحب آگهی امکان ویرایش دارد</h1>
          <Link
            href={`/listings/${existingListing.id}`}
            className="inline-flex h-10 px-5 items-center rounded-xl bg-primary text-white text-sm font-medium"
          >
            بازگشت به آگهی
          </Link>
        </div>
      </div>
    );
  }

  function updateField<K extends keyof ListingFormInput>(key: K, value: ListingFormInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function toggleDelivery(method: DeliveryMethod) {
    const exists = input.deliveryMethods.includes(method);
    const next = exists
      ? input.deliveryMethods.filter((m) => m !== method)
      : [...input.deliveryMethods, method];
    updateField("deliveryMethods", next);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    if (input.images.length + files.length > MAX_IMAGES) {
      setErrors((prev) => ({ ...prev, images: "حداکثر ۵ تصویر مجاز است" }));
      return;
    }

    setUploading(true);
    const nextImages = [...input.images];
    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        setErrors((prev) => ({ ...prev, images: err }));
        setUploading(false);
        return;
      }
      try {
        const compressed = await compressImageFile(file, 800, 0.78);
        nextImages.push(compressed);
      } catch (err2) {
        setErrors((prev) => ({
          ...prev,
          images: err2 instanceof Error ? err2.message : "خطا در پردازش تصویر",
        }));
        setUploading(false);
        return;
      }
    }
    updateField("images", nextImages);
    setUploading(false);
  }

  function handlePickSamplePhoto(src: string) {
    if (input.images.includes(src)) return;
    if (input.images.length >= MAX_IMAGES) {
      setErrors((prev) => ({ ...prev, images: "حداکثر ۵ تصویر مجاز است" }));
      return;
    }
    updateField("images", [...input.images, src]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const fieldErrors = validateListingInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    const normalizedPhone = normalizePersianDigits(input.phone).trim();
    const numericPrice = input.isNegotiable
      ? null
      : Number(normalizePersianDigits(input.priceToman).replace(/[,٬\s]/g, ""));

    const record: Listing = {
      id: existingListing?.id ?? `kb-${Date.now()}`,
      ownerId: existingListing?.ownerId ?? session!.id,
      title: input.title.trim(),
      description: input.description.trim(),
      categoryId: input.categoryId as CategoryId,
      priceToman: numericPrice,
      isNegotiable: input.isNegotiable,
      preparationStatus: input.preparationStatus as PreparationStatus,
      deliveryMethods: input.deliveryMethods,
      city: input.city,
      neighborhood: input.neighborhood.trim() || undefined,
      sellerName: input.sellerName.trim(),
      contact: {
        phone: normalizedPhone,
        whatsapp: input.whatsapp.trim() || undefined,
        telegram: input.telegram.trim() || undefined,
        eitaa: input.eitaa.trim() || undefined,
        instagram: input.instagram.trim() || undefined,
      },
      images: input.images,
      status: existingListing?.status ?? "active",
      createdAt: existingListing?.createdAt ?? new Date().toISOString(),
    };

    try {
      if (mode === "edit") {
        updateListing(record);
        showToast("تغییرات ذخیره شد");
      } else {
        createListing(record);
        showToast("آگهی منتشر شد");
      }
      router.push(`/listings/${record.id}`);
    } catch (err) {
      if (err instanceof StorageQuotaError) {
        setErrors({ images: err.message });
      }
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          {mode === "create" ? "ثبت آگهی جدید" : "ویرایش آگهی"}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6" noValidate>
          {/* Section 1: Photos */}
          <fieldset className="rounded-2xl bg-surface border border-border p-5 space-y-4">
            <legend className="text-base font-semibold text-ink px-1">تصاویر آگهی</legend>
            <div className="flex flex-wrap gap-3">
              {input.images.map((src, idx) => (
                <div
                  key={`${src.slice(0, 24)}-${idx}`}
                  className="relative w-24 aspect-[4/3] rounded-xl overflow-hidden border border-border bg-stone"
                >
                  <img src={src} alt={`تصویر ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        "images",
                        input.images.filter((_, i) => i !== idx)
                      )
                    }
                    aria-label="حذف تصویر"
                    className="absolute top-1 end-1 w-7 h-7 rounded-lg bg-ink/80 text-white flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {input.images.length < MAX_IMAGES && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-24 aspect-[4/3] rounded-xl border border-dashed border-border-strong bg-canvas hover:bg-stone flex flex-col items-center justify-center gap-1 text-xs text-ink-muted"
                >
                  <ImagePlus className="w-5 h-5 text-primary" aria-hidden="true" />
                  <span>{uploading ? "در حال فشرده‌سازی…" : "افزودن عکس"}</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileSelect}
                className="sr-only"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-border">
              <span className="text-xs text-ink-muted block">انتخاب سریع از عکس‌های نمونه:</span>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {SAMPLE_PHOTOS.map((sample) => (
                  <button
                    key={sample.src}
                    type="button"
                    onClick={() => handlePickSamplePhoto(sample.src)}
                    className="shrink-0 w-16 aspect-[4/3] rounded-lg overflow-hidden border border-border hover:border-primary"
                    title={sample.label}
                  >
                    <img src={sample.src} alt={sample.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {errors.images && (
              <p role="alert" className="text-xs font-medium text-danger">
                {errors.images}
              </p>
            )}
          </fieldset>

          {/* Section 2: Details & Price */}
          <fieldset className="rounded-2xl bg-surface border border-border p-5 space-y-4">
            <legend className="text-base font-semibold text-ink px-1">مشخصات و قیمت</legend>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-ink mb-1.5">
                عنوان آگهی
              </label>
              <input
                id="title"
                type="text"
                maxLength={80}
                value={input.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="مثلاً ترشی لیته انار خانگی یک‌کیلویی…"
                className="w-full h-11 px-3.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:bg-surface focus:border-primary focus:outline-none"
              />
              {errors.title && <p role="alert" className="text-xs text-danger mt-1">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-ink mb-1.5">
                  دسته‌بندی
                </label>
                <select
                  id="category"
                  value={input.categoryId}
                  onChange={(e) => updateField("categoryId", e.target.value as CategoryId | "")}
                  className="w-full h-11 px-3 rounded-xl bg-canvas border border-border text-sm text-ink"
                >
                  <option value="">انتخاب کنید…</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                {errors.categoryId && (
                  <p role="alert" className="text-xs text-danger mt-1">{errors.categoryId}</p>
                )}
              </div>

              <div>
                <label htmlFor="price" className="block text-sm font-medium text-ink mb-1.5">
                  قیمت (تومان)
                </label>
                <input
                  id="price"
                  type="text"
                  inputMode="numeric"
                  disabled={input.isNegotiable}
                  value={input.priceToman}
                  onChange={(e) => updateField("priceToman", e.target.value)}
                  placeholder="مثلاً ۱۸۵۰۰۰…"
                  className="w-full h-11 px-3.5 rounded-xl bg-canvas border border-border text-sm text-ink tabular-nums disabled:opacity-50"
                />
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.isNegotiable}
                    onChange={(e) => updateField("isNegotiable", e.target.checked)}
                    className="w-4 h-4 accent-primary"
                  />
                  قیمت توافقی
                </label>
                {errors.priceToman && (
                  <p role="alert" className="text-xs text-danger mt-1">{errors.priceToman}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-ink mb-1.5">
                توضیحات
              </label>
              <textarea
                id="description"
                rows={4}
                maxLength={1500}
                value={input.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="مواد اولیه، ابعاد یا وزن، شرایط نگهداری و نحوه بسته‌بندی را بنویسید…"
                className="w-full p-3.5 rounded-xl bg-canvas border border-border text-sm text-ink focus:bg-surface focus:border-primary focus:outline-none"
              />
              {errors.description && (
                <p role="alert" className="text-xs text-danger mt-1">{errors.description}</p>
              )}
            </div>
          </fieldset>

          {/* Section 3: Preparation & Delivery */}
          <fieldset className="rounded-2xl bg-surface border border-border p-5 space-y-4">
            <legend className="text-base font-semibold text-ink px-1">آماده‌سازی و تحویل</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-sm font-medium text-ink mb-2">وضعیت آماده‌سازی</span>
                <div className="flex items-center gap-2">
                  {[
                    { value: "ready", label: "آماده ارسال" },
                    { value: "made_to_order", label: "سفارشی‌ساز" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateField("preparationStatus", opt.value as PreparationStatus)
                      }
                      className={`h-10 px-4 rounded-xl border text-xs font-medium ${
                        input.preparationStatus === opt.value
                          ? "bg-secondary text-white border-secondary"
                          : "bg-canvas text-ink border-border"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-ink mb-2">روش تحویل</span>
                <div className="flex items-center gap-2">
                  {[
                    { value: "pickup" as const, label: "حضوری" },
                    { value: "shipping" as const, label: "ارسال" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleDelivery(opt.value)}
                      className={`h-10 px-4 rounded-xl border text-xs font-medium ${
                        input.deliveryMethods.includes(opt.value)
                          ? "bg-ink text-canvas border-ink"
                          : "bg-canvas text-ink border-border"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {errors.deliveryMethods && (
                  <p role="alert" className="text-xs text-danger mt-1">{errors.deliveryMethods}</p>
                )}
              </div>
            </div>
          </fieldset>

          {/* Section 4: Location & Contact */}
          <fieldset className="rounded-2xl bg-surface border border-border p-5 space-y-4">
            <legend className="text-base font-semibold text-ink px-1">موقعیت و اطلاعات تماس</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-ink mb-1.5">
                  شهر
                </label>
                <select
                  id="city"
                  value={input.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-canvas border border-border text-sm text-ink"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="neighborhood" className="block text-sm font-medium text-ink mb-1.5">
                  محله (اختیاری)
                </label>
                <input
                  id="neighborhood"
                  type="text"
                  value={input.neighborhood}
                  onChange={(e) => updateField("neighborhood", e.target.value)}
                  placeholder="مثلاً یوسف‌آباد…"
                  className="w-full h-11 px-3.5 rounded-xl bg-canvas border border-border text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="sellerName" className="block text-sm font-medium text-ink mb-1.5">
                  نام فروشنده
                </label>
                <input
                  id="sellerName"
                  type="text"
                  value={input.sellerName}
                  onChange={(e) => updateField("sellerName", e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-canvas border border-border text-sm text-ink"
                />
                {errors.sellerName && (
                  <p role="alert" className="text-xs text-danger mt-1">{errors.sellerName}</p>
                )}
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-ink mb-1.5">
                  شماره موبایل (اجباری)
                </label>
                <input
                  id="phone"
                  type="tel"
                  dir="ltr"
                  inputMode="numeric"
                  spellCheck={false}
                  value={input.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="09123456789…"
                  className="w-full h-11 px-3.5 rounded-xl bg-canvas border border-border text-sm text-ink text-start tabular-nums"
                />
                {errors.phone && (
                  <p role="alert" className="text-xs text-danger mt-1">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
              <div>
                <label htmlFor="whatsapp" className="block text-xs font-medium text-ink-muted mb-1">
                  واتساپ (اختیاری)
                </label>
                <input
                  id="whatsapp"
                  type="url"
                  dir="ltr"
                  value={input.whatsapp}
                  onChange={(e) => updateField("whatsapp", e.target.value)}
                  placeholder="https://wa.me/98…"
                  className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-xs text-ink text-start"
                />
              </div>
              <div>
                <label htmlFor="eitaa" className="block text-xs font-medium text-ink-muted mb-1">
                  ایتا (اختیاری)
                </label>
                <input
                  id="eitaa"
                  type="url"
                  dir="ltr"
                  value={input.eitaa}
                  onChange={(e) => updateField("eitaa", e.target.value)}
                  placeholder="https://eitaa.com/…"
                  className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-xs text-ink text-start"
                />
              </div>
              <div>
                <label htmlFor="telegram" className="block text-xs font-medium text-ink-muted mb-1">
                  تلگرام (اختیاری)
                </label>
                <input
                  id="telegram"
                  type="url"
                  dir="ltr"
                  value={input.telegram}
                  onChange={(e) => updateField("telegram", e.target.value)}
                  placeholder="https://t.me/…"
                  className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-xs text-ink text-start"
                />
              </div>
              <div>
                <label htmlFor="instagram" className="block text-xs font-medium text-ink-muted mb-1">
                  اینستاگرام (اختیاری)
                </label>
                <input
                  id="instagram"
                  type="url"
                  dir="ltr"
                  value={input.instagram}
                  onChange={(e) => updateField("instagram", e.target.value)}
                  placeholder="https://instagram.com/…"
                  className="w-full h-10 px-3 rounded-xl bg-canvas border border-border text-xs text-ink text-start"
                />
              </div>
            </div>
          </fieldset>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="h-12 px-7 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {mode === "create" ? "انتشار آگهی" : "ذخیره تغییرات"}
            </button>
            <Link
              href={mode === "edit" && existingListing ? `/listings/${existingListing.id}` : "/"}
              className="h-12 px-5 rounded-xl border border-border bg-surface hover:bg-stone text-sm font-medium text-ink inline-flex items-center"
            >
              انصراف
            </Link>
          </div>
        </form>

        {/* Live Desktop Preview */}
        <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 space-y-3">
          <div className="text-xs font-medium text-ink-muted">پیش‌نمایش زنده کارت</div>
          <div className="max-w-[300px]">
            <ListingCard listing={previewListing} preview />
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

interface PhotoGalleryProps {
  images: string[];
  title: string;
  isSold?: boolean;
}

export function PhotoGallery({ images, title, isSold = false }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeImages = images.length > 0 ? images : ["/images/listings/listing-01.jpg"];
  const currentSrc = safeImages[activeIndex] ?? safeImages[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev + 1) % safeImages.length);
      }
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, safeImages.length]);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-stone border border-border">
        <img
          src={currentSrc}
          alt={title}
          className={`w-full h-full object-cover ${isSold ? "opacity-75 grayscale-[25%]" : ""}`}
        />

        {isSold && (
          <span className="absolute top-3 start-3 px-3 py-1 rounded-lg bg-ink text-canvas text-xs font-semibold">
            فروخته‌شده
          </span>
        )}

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="بزرگ‌نمایی تصویر"
          className="absolute bottom-3 end-3 min-w-[44px] min-h-[44px] rounded-xl bg-surface/90 border border-border text-ink hover:bg-surface inline-flex items-center justify-center"
        >
          <Maximize2 className="w-4 h-4" aria-hidden="true" />
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length)
              }
              aria-label="تصویر قبلی"
              className="absolute top-1/2 -translate-y-1/2 start-3 min-w-[44px] min-h-[44px] rounded-full bg-surface/90 border border-border text-ink hover:bg-surface inline-flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % safeImages.length)}
              aria-label="تصویر بعدی"
              className="absolute top-1/2 -translate-y-1/2 end-3 min-w-[44px] min-h-[44px] rounded-full bg-surface/90 border border-border text-ink hover:bg-surface inline-flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`نمایش تصویر ${idx + 1}`}
              className={`relative w-20 aspect-[4/3] rounded-xl overflow-hidden border-2 shrink-0 ${
                idx === activeIndex ? "border-primary" : "border-border opacity-75 hover:opacity-100"
              }`}
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="نمایش بزرگ تصویر"
          className="animate-backdrop-in fixed inset-0 z-50 bg-ink/90 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="بستن بزرگ‌نمایی"
            className="absolute top-4 end-4 min-w-[44px] min-h-[44px] rounded-xl bg-surface text-ink flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <img
            src={currentSrc}
            alt={title}
            className="animate-dialog-in max-w-full max-h-[85vh] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}

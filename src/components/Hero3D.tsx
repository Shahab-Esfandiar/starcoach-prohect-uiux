"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const HeroWebGLScene = dynamic(
  () => import("@/components/HeroWebGLScene").then((m) => m.HeroWebGLScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[320px] sm:h-[390px] lg:h-[440px] flex items-center justify-center">
        <div className="w-56 h-56 rounded-full bg-stone/70 animate-pulse" />
      </div>
    ),
  }
);

export function Hero3D() {
  return (
    <section className="relative border-b border-border bg-canvas overflow-hidden">
      {/* Subtle faded Iranian geometric (Girih / 8-point Shamseh) SVG background pattern */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.085]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="kb-iranian-girih"
            width="120"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            {/* Outer diamond frame */}
            <path
              d="M60 4 L116 60 L60 116 L4 60 Z"
              fill="none"
              stroke="#8C5638"
              strokeWidth="1.2"
            />
            {/* Rotated square forming 8-point Shamseh star */}
            <rect
              x="22"
              y="22"
              width="76"
              height="76"
              fill="none"
              stroke="#3F6254"
              strokeWidth="1"
            />
            <rect
              x="22"
              y="22"
              width="76"
              height="76"
              transform="rotate(45 60 60)"
              fill="none"
              stroke="#B84A27"
              strokeWidth="1.1"
            />
            {/* Inner octagon motif */}
            <polygon
              points="60,36 77,43 84,60 77,77 60,84 43,77 36,60 43,43"
              fill="none"
              stroke="#8C5638"
              strokeWidth="0.9"
            />
            {/* Connecting corner arches */}
            <path
              d="M0 30 L30 0 M90 0 L120 30 M120 90 L90 120 M30 120 L0 90"
              fill="none"
              stroke="#B84A27"
              strokeWidth="0.85"
            />
            <circle cx="60" cy="60" r="5" fill="none" stroke="#3F6254" strokeWidth="1" />
          </pattern>
          <radialGradient id="kb-girih-fade" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="white" stopOpacity="0.45" />
            <stop offset="100%" stopColor="white" stopOpacity="1" />
          </radialGradient>
          <mask id="kb-girih-mask">
            <rect width="100%" height="100%" fill="url(#kb-girih-fade)" />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#kb-iranian-girih)"
          mask="url(#kb-girih-mask)"
        />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 min-h-[580px] lg:min-h-[calc(100dvh-4rem)] flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center w-full">
          {/* Copy column */}
          <div className="lg:col-span-6 space-y-6 min-w-0 animate-fade-rise">
            <BrandLogo variant="compact" />
            <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-bold leading-[1.3] text-ink text-balance">
              دست‌پخت‌ها و دست‌سازهای خانگی، مستقیم از تولیدکننده
            </h1>
            <p className="text-sm sm:text-base leading-8 text-ink-muted max-w-xl">
              خوراکی‌های تازه و صنایع‌دستی را ببینید، مستقیم با فروشنده تماس بگیرید یا درخواست سفارش آزمایشی ثبت کنید.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#showcase"
                className="h-12 px-7 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold inline-flex items-center justify-center transition-colors"
              >
                گشتن در ویترین
              </a>
              <Link
                href="/new"
                className="h-12 px-6 rounded-xl border border-border bg-surface/90 hover:bg-stone text-sm font-medium text-ink inline-flex items-center justify-center transition-colors"
              >
                ثبت آگهی رایگان
              </Link>
            </div>
          </div>

          {/* Interactive Three.js WebGL 3D Ceramics Stage */}
          <div className="lg:col-span-6 flex items-center justify-center min-w-0">
            <HeroWebGLScene />
          </div>
        </div>

        <a
          href="#showcase"
          aria-label="اسکرول به ویترین آگهی‌ها"
          className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-primary transition-colors mx-auto mt-auto pt-6"
        >
          <span>مشاهده ویترین</span>
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

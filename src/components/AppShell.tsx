"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Bookmark,
  Home,
  LogIn,
  PlusCircle,
  ShoppingBag,
  User,
} from "lucide-react";
import { AuthModal } from "@/components/AuthModal";
import { BrandLogo } from "@/components/BrandLogo";
import { CartDrawer } from "@/components/CartDrawer";
import { ToastContainer } from "@/components/ToastContainer";
import { useUi, useUser } from "@/context/StoreProvider";
import { CATEGORIES } from "@/data/categories";
import { formatPersianNumber } from "@/lib/format";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { session, cartCount } = useUser();
  const { openAuthModal, openCartDrawer } = useUi();

  const isDetailPage = /^\/listings\/[^/]+$/.test(pathname);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-white"
      >
        پرش به محتوای اصلی
      </a>

      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/" className="shrink-0" aria-label="صفحه اصلی خونه‌بازار">
              <BrandLogo />
            </Link>

            <nav aria-label="ناوبری اصلی" className="hidden md:flex items-center gap-1">
              <Link
                href="/#showcase"
                className={`h-9 px-3 rounded-lg inline-flex items-center text-sm font-medium transition-colors ${
                  pathname === "/" ? "text-ink bg-stone/70" : "text-ink-muted hover:text-ink hover:bg-stone/50"
                }`}
              >
                ویترین
              </Link>
              <Link
                href="/my-listings?tab=bookmarks"
                className="h-9 px-3 rounded-lg inline-flex items-center text-sm font-medium text-ink-muted hover:text-ink hover:bg-stone/50 transition-colors"
              >
                نشان‌شده‌ها
              </Link>
              {session && (
                <Link
                  href="/my-listings"
                  className={`h-9 px-3 rounded-lg inline-flex items-center text-sm font-medium transition-colors ${
                    pathname === "/my-listings"
                      ? "text-ink bg-stone/70"
                      : "text-ink-muted hover:text-ink hover:bg-stone/50"
                  }`}
                >
                  آگهی‌های من
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`سبد خرید با ${formatPersianNumber(cartCount)} آگهی`}
              className="min-w-[44px] h-10 px-3 rounded-xl border border-border bg-surface hover:bg-stone inline-flex items-center justify-center gap-1.5 text-sm font-medium text-ink transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">سبد</span>
              <span className="tabular-nums text-xs font-semibold px-1.5 py-0.5 rounded-md bg-primary-tint text-primary">
                {formatPersianNumber(cartCount)}
              </span>
            </button>

            {session ? (
              <Link
                href="/my-listings"
                className="hidden md:inline-flex h-10 px-3.5 rounded-xl border border-border bg-surface hover:bg-stone items-center gap-2 text-sm font-medium text-ink max-w-[160px] transition-colors"
              >
                <User className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span className="truncate">{session.name}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="hidden md:inline-flex h-10 px-3.5 rounded-xl border border-border bg-surface hover:bg-stone items-center gap-1.5 text-sm font-medium text-ink transition-colors"
              >
                <LogIn className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
                ورود
              </button>
            )}

            <Link
              href="/new"
              className="hidden md:inline-flex h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold items-center gap-1.5 transition-colors"
            >
              ثبت آگهی
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className={`flex-1 ${isDetailPage ? "pb-24 md:pb-10" : "pb-20 md:pb-10"}`}
      >
        {children}
      </main>

      <footer className="bg-surface pb-24 md:pb-0">
        {/* Subtle Iranian geometric accent rule */}
        <div
          aria-hidden="true"
          className="h-2.5 w-full border-t border-b border-border/80 bg-canvas"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(184,74,39,0.22) 0 12px, transparent 12px 24px, rgba(63,98,84,0.22) 24px 36px, transparent 36px 48px)",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-3">
            <BrandLogo variant="default" />
            <p className="text-sm leading-6 text-ink-muted">
              بازارچه آگهی محصولات خوراکی خانگی و صنایع‌دستی برای ارتباط مستقیم خریدار و تولیدکننده.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">خوراکی‌های خانگی</h3>
            <ul className="space-y-2 text-sm text-ink-muted">
              {CATEGORIES.filter((c) => c.group === "food").map((cat) => (
                <li key={cat.id}>
                  <Link href={`/?category=${cat.id}#showcase`} className="hover:text-primary transition-colors">
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">صنایع‌دستی و دست‌ساز</h3>
            <ul className="space-y-2 text-sm text-ink-muted">
              {CATEGORIES.filter((c) => c.group === "craft").map((cat) => (
                <li key={cat.id}>
                  <Link href={`/?category=${cat.id}#showcase`} className="hover:text-primary transition-colors">
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">دسترسی سریع</h3>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/#showcase" className="hover:text-primary transition-colors">
                  ویترین آگهی‌ها
                </Link>
              </li>
              <li>
                <Link href="/new" className="hover:text-primary transition-colors">
                  ثبت آگهی جدید
                </Link>
              </li>
              <li>
                <Link href="/my-listings" className="hover:text-primary transition-colors">
                  آگهی‌های من
                </Link>
              </li>
              <li>
                <Link href="/my-listings?tab=bookmarks" className="hover:text-primary transition-colors">
                  نشان‌شده‌ها
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 text-xs text-ink-muted flex flex-wrap items-center justify-between gap-2">
            <span>خونه‌بازار، بازارچه آگهی محصولات خانگی و دست‌ساز</span>
            <span>فونت: آراد (محمد درویشی)</span>
          </div>
        </div>
      </footer>

      {!isDetailPage && (
        <Suspense fallback={null}>
          <MobileBottomNav pathname={pathname} />
        </Suspense>
      )}

      <AuthModal />
      <CartDrawer />
      <ToastContainer />
    </>
  );
}

function MobileBottomNav({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const isBookmarksTab =
    pathname === "/my-listings" && searchParams.get("tab") === "bookmarks";
  const isAccountTab = pathname === "/my-listings" && !isBookmarksTab;

  return (
    <nav
      aria-label="ناوبری پایین موبایل"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/98 backdrop-blur-sm border-t border-border px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16">
        <Link
          href="/"
          className={`min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
            pathname === "/" ? "text-primary" : "text-ink-muted"
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span>ویترین</span>
        </Link>
        <Link
          href="/new"
          className={`min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
            pathname === "/new" ? "text-primary" : "text-ink-muted"
          }`}
        >
          <PlusCircle className="w-5 h-5" aria-hidden="true" />
          <span>ثبت آگهی</span>
        </Link>
        <Link
          href="/my-listings?tab=bookmarks"
          className={`min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
            isBookmarksTab ? "text-primary" : "text-ink-muted"
          }`}
        >
          <Bookmark className="w-5 h-5" aria-hidden="true" />
          <span>نشان‌شده‌ها</span>
        </Link>
        <Link
          href="/my-listings"
          className={`min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
            isAccountTab ? "text-primary" : "text-ink-muted"
          }`}
        >
          <User className="w-5 h-5" aria-hidden="true" />
          <span>حساب من</span>
        </Link>
      </div>
    </nav>
  );
}

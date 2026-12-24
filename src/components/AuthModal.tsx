"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useUi, useUser } from "@/context/StoreProvider";
import { normalizePersianDigits } from "@/lib/format";
import {
  DEMO_OTP_CODE,
  validateAuthName,
  validateAuthOtp,
  validateAuthPhone,
} from "@/lib/validation";

export function AuthModal() {
  const { authModalOpen, closeAuthModal } = useUi();
  const { signIn } = useUser();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authModalOpen, closeAuthModal]);

  useEffect(() => {
    if (!authModalOpen) {
      setStep("phone");
      setPhone("");
      setOtp("");
      setName("");
      setError(null);
    }
  }, [authModalOpen]);

  if (!authModalOpen) return null;

  function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    const phoneErr = validateAuthPhone(phone);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    const nameErr = validateAuthName(name);
    if (nameErr) {
      setError(nameErr);
      return;
    }
    setError(null);
    setStep("otp");
  }

  function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    const otpErr = validateAuthOtp(otp);
    if (otpErr) {
      setError(otpErr);
      return;
    }
    const normalizedPhone = normalizePersianDigits(phone).trim();
    signIn({
      id: `member-${normalizedPhone}`,
      phone: normalizedPhone,
      name: name.trim(),
    });
  }

  function handleQuickDemoSignIn() {
    signIn({
      id: "member-demo",
      phone: "09120001234",
      name: "کاربر آزمایشی",
    });
  }

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px] overscroll-contain"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="animate-dialog-in w-full max-w-md rounded-2xl bg-surface border border-border p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <BrandLogo variant="compact" />
            <h2 id="auth-modal-title" className="text-lg font-semibold text-ink mt-3">
              {step === "phone" ? "ورود به حساب کاربری" : "تایید شماره موبایل"}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="بستن پنجره ورود"
            className="min-w-[44px] min-h-[44px] -me-2 -mt-2 rounded-xl flex items-center justify-center text-ink-muted hover:bg-stone hover:text-ink"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {step === "phone" ? (
          <form onSubmit={handlePhoneSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-ink mb-1.5">
                نام نمایشی
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً سارا محمدی…"
                className="w-full h-11 px-3.5 rounded-xl bg-surface border border-border text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-phone" className="block text-sm font-medium text-ink mb-1.5">
                شماره موبایل
              </label>
              <input
                id="auth-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                dir="ltr"
                spellCheck={false}
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789…"
                className="w-full h-11 px-3.5 rounded-xl bg-surface border border-border text-sm text-ink text-start tabular-nums placeholder:text-ink-muted focus:border-primary focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
            >
              دریافت کد تایید
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="mt-5 space-y-4" noValidate>
            <p className="text-sm text-ink-muted">
              کد تایید آزمایشی برای شماره{" "}
              <span className="font-semibold text-ink tabular-nums" dir="ltr">
                {normalizePersianDigits(phone)}
              </span>{" "}
              عدد <span className="font-semibold text-primary tabular-nums">{DEMO_OTP_CODE}</span>{" "}
              است.
            </p>
            <div>
              <label htmlFor="auth-otp" className="block text-sm font-medium text-ink mb-1.5">
                کد تایید ۴ رقمی
              </label>
              <input
                id="auth-otp"
                name="otp"
                type="text"
                inputMode="numeric"
                dir="ltr"
                spellCheck={false}
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="1234…"
                className="w-full h-11 px-3.5 rounded-xl bg-surface border border-border text-base tracking-[0.25em] text-center text-ink tabular-nums focus:border-primary focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-danger">
                {error}
              </p>
            )}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
              >
                ورود
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setError(null);
                }}
                className="h-11 px-4 rounded-xl border border-border text-sm font-medium text-ink hover:bg-stone transition-colors"
              >
                ویرایش شماره
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-border">
          <button
            type="button"
            onClick={handleQuickDemoSignIn}
            className="w-full h-11 rounded-xl bg-secondary-tint text-secondary border border-secondary/20 hover:bg-secondary/10 text-sm font-semibold transition-colors"
          >
            ورود سریع آزمایشی
          </button>
        </div>
      </div>
    </div>
  );
}

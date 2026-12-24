"use client";

import { X } from "lucide-react";
import { useUi } from "@/context/StoreProvider";

export function ToastContainer() {
  const { toasts, dismissToast } = useUi();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 inset-x-0 mx-auto z-50 flex flex-col gap-2 items-center w-full max-w-sm px-4 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`animate-toast-in pointer-events-auto inline-flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg border ${
            toast.tone === "error"
              ? "bg-danger text-white border-danger"
              : "bg-ink text-canvas border-ink"
          }`}
        >
          <span className="min-w-0 break-words">{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="بستن پیام"
            className="shrink-0 p-1 rounded-md hover:bg-white/15"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

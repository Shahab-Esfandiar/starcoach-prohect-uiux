import { Suspense } from "react";
import { MyListingsClient } from "@/components/MyListingsClient";

export default function MyListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-center text-sm text-ink-muted">
          در حال بارگذاری…
        </div>
      }
    >
      <MyListingsClient />
    </Suspense>
  );
}

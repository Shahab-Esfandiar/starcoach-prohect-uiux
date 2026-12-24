import { Suspense } from "react";
import { StorefrontClient, StorefrontFallback } from "@/components/StorefrontClient";

export default function HomePage() {
  return (
    <Suspense fallback={<StorefrontFallback />}>
      <StorefrontClient />
    </Suspense>
  );
}

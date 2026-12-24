import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { StoreProvider } from "@/context/StoreProvider";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const arad = localFont({
  src: "../../public/fonts/AradFDVF.woff2",
  variable: "--font-arad",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "خونه‌بازار | بازارچه آگهی محصولات خانگی و دست‌ساز",
  description:
    "ویترین و بازارچه آگهی فارسی برای خوراکی‌های خانگی و صنایع‌دستی؛ مشاهده آگهی، تماس مستقیم با فروشنده، نشان‌کردن، دیدگاه امتیازدار و سبد خرید سبک.",
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={arad.variable}>
      <body className="min-h-dvh flex flex-col bg-canvas text-ink-body antialiased">
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}

import type { CategoryId, CategoryMeta } from "@/lib/types";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "pickles-preserves",
    label: "ترشی، مربا و چاشنی",
    group: "food",
    groupLabel: "خوراکی‌های خانگی",
  },
  {
    id: "lavashak-snacks",
    label: "لواشک و تنقلات",
    group: "food",
    groupLabel: "خوراکی‌های خانگی",
  },
  {
    id: "sweets-desserts",
    label: "شیرینی، کیک و دسر",
    group: "food",
    groupLabel: "خوراکی‌های خانگی",
  },
  {
    id: "home-meals",
    label: "غذای خانگی و آماده",
    group: "food",
    groupLabel: "خوراکی‌های خانگی",
  },
  {
    id: "jewelry",
    label: "زیورآلات دست‌ساز",
    group: "craft",
    groupLabel: "صنایع‌دستی و دست‌ساز",
  },
  {
    id: "home-decor",
    label: "دکور و اکسسوری خانه",
    group: "craft",
    groupLabel: "صنایع‌دستی و دست‌ساز",
  },
  {
    id: "knit-textile",
    label: "بافتنی و دوختنی",
    group: "craft",
    groupLabel: "صنایع‌دستی و دست‌ساز",
  },
  {
    id: "wood-pottery",
    label: "صنایع‌دستی چوبی و سفالی",
    group: "craft",
    groupLabel: "صنایع‌دستی و دست‌ساز",
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

export const CITIES: string[] = [
  "تهران",
  "اصفهان",
  "شیراز",
  "مشهد",
  "تبریز",
  "رشت",
  "کرج",
];

export const SAMPLE_PHOTOS: { src: string; label: string }[] = [
  { src: "/images/listings/listing-01.jpg", label: "ترشی خانگی" },
  { src: "/images/listings/listing-02.jpg", label: "مربای شیشه‌ای" },
  { src: "/images/listings/listing-07.jpg", label: "لواشک میوه‌ای" },
  { src: "/images/listings/listing-12.jpg", label: "شیرینی پسته" },
  { src: "/images/listings/listing-17.jpg", label: "غذای خانگی" },
  { src: "/images/listings/listing-21.jpg", label: "دستبند دست‌ساز" },
  { src: "/images/listings/listing-26.jpg", label: "شمع معطر" },
  { src: "/images/listings/listing-30.jpg", label: "شال بافتنی" },
  { src: "/images/listings/listing-33.jpg", label: "کاسه سفالی" },
  { src: "/images/listings/listing-35.jpg", label: "ماگ سفالی" },
];

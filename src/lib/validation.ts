import { normalizePersianDigits } from "@/lib/format";
import type { ListingFormInput } from "@/lib/types";

export const IRAN_MOBILE_REGEX = /^09\d{9}$/;
export const DEMO_OTP_CODE = "1234";
export const MAX_IMAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type FieldErrors = Partial<Record<keyof ListingFormInput, string>>;

export function validateAuthPhone(rawPhone: string): string | null {
  const normalized = normalizePersianDigits(rawPhone).trim();
  if (!IRAN_MOBILE_REGEX.test(normalized)) {
    return "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد";
  }
  return null;
}

export function validateAuthOtp(rawOtp: string): string | null {
  const normalized = normalizePersianDigits(rawOtp).trim();
  if (normalized !== DEMO_OTP_CODE) {
    return "کد تایید آزمایشی ۱۲۳۴ است";
  }
  return null;
}

export function validateAuthName(rawName: string): string | null {
  const trimmed = rawName.trim();
  if (trimmed.length < 2 || trimmed.length > 40) {
    return "نام نمایشی باید بین ۲ تا ۴۰ کاراکتر باشد";
  }
  return null;
}

export function validateImageFile(file: Pick<File, "type" | "size">): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
    return "فقط تصاویر JPG، PNG یا WebP تا ۵ مگابایت مجاز است";
  }
  return null;
}

export function validateCommentInput(body: string, rating?: number): string | null {
  const trimmed = body.trim();
  if (trimmed.length < 3 || trimmed.length > 500) {
    return "متن دیدگاه باید بین ۳ تا ۵۰۰ کاراکتر باشد";
  }
  if (rating !== undefined && (rating < 1 || rating > 5 || !Number.isInteger(rating))) {
    return "امتیاز باید بین ۱ تا ۵ ستاره باشد";
  }
  return null;
}

export function validateListingInput(input: ListingFormInput): FieldErrors {
  const errors: FieldErrors = {};
  const title = input.title.trim();
  if (title.length < 5 || title.length > 80) {
    errors.title = "عنوان آگهی باید بین ۵ تا ۸۰ کاراکتر باشد";
  }

  if (!input.categoryId) {
    errors.categoryId = "انتخاب دسته‌بندی الزامی است";
  }

  if (!input.isNegotiable) {
    const rawPrice = normalizePersianDigits(input.priceToman).replace(/[,٬\s]/g, "");
    const numericPrice = Number(rawPrice);
    if (!rawPrice || !Number.isInteger(numericPrice) || numericPrice < 1000) {
      errors.priceToman = "قیمت باید عدد صحیح حداقل ۱٬۰۰۰ تومان باشد یا گزینه توافقی را انتخاب کنید";
    }
  }

  const description = input.description.trim();
  if (description.length < 20 || description.length > 1500) {
    errors.description = "توضیحات باید بین ۲۰ تا ۱۵۰۰ کاراکتر باشد";
  }

  if (!input.preparationStatus) {
    errors.preparationStatus = "وضعیت آماده‌سازی را انتخاب کنید";
  }

  if (!input.deliveryMethods || input.deliveryMethods.length < 1) {
    errors.deliveryMethods = "حداقل یک روش تحویل (حضوری یا ارسال) انتخاب کنید";
  }

  if (!input.city.trim()) {
    errors.city = "انتخاب شهر الزامی است";
  }

  const sellerName = input.sellerName.trim();
  if (sellerName.length < 2 || sellerName.length > 40) {
    errors.sellerName = "نام فروشنده باید بین ۲ تا ۴۰ کاراکتر باشد";
  }

  const phoneError = validateAuthPhone(input.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (!input.images || input.images.length < 1 || input.images.length > MAX_IMAGES) {
    errors.images = "حداقل ۱ و حداکثر ۵ تصویر اضافه کنید";
  }

  return errors;
}

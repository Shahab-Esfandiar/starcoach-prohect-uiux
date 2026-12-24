import { describe, expect, it } from "vitest";
import { normalizePersianDigits } from "@/lib/format";
import {
  validateAuthOtp,
  validateAuthPhone,
  validateCommentInput,
  validateImageFile,
  validateListingInput,
} from "@/lib/validation";

describe("validation rules (AC7, AC9, AC10, AC15)", () => {
  it("normalizes Persian digits and validates Iranian mobile numbers", () => {
    expect(normalizePersianDigits("۰۹۱۲۳۴۵۶۷۸۹")).toBe("09123456789");
    expect(validateAuthPhone("۰۹۱۲۳۴۵۶۷۸۹")).toBeNull();
    expect(validateAuthPhone("08123456789")).toContain("۰۹");
    expect(validateAuthPhone("091234")).toContain("۱۱ رقم");
  });

  it("validates demo OTP 1234", () => {
    expect(validateAuthOtp("۱۲۳۴")).toBeNull();
    expect(validateAuthOtp("9999")).toContain("۱۲۳۴");
  });

  it("validates listing form fields and returns inline Persian errors", () => {
    const errors = validateListingInput({
      title: "",
      description: "کوتاه",
      categoryId: "",
      priceToman: "500",
      isNegotiable: false,
      preparationStatus: "",
      deliveryMethods: [],
      city: "",
      neighborhood: "",
      sellerName: "م",
      phone: "12345",
      whatsapp: "",
      telegram: "",
      eitaa: "",
      instagram: "",
      images: [],
    });

    expect(errors.title).toBeDefined();
    expect(errors.categoryId).toBeDefined();
    expect(errors.priceToman).toBeDefined();
    expect(errors.description).toBeDefined();
    expect(errors.preparationStatus).toBeDefined();
    expect(errors.deliveryMethods).toBeDefined();
    expect(errors.city).toBeDefined();
    expect(errors.sellerName).toBeDefined();
    expect(errors.phone).toBeDefined();
    expect(errors.images).toBeDefined();
  });

  it("accepts negotiable listing with empty price", () => {
    const errors = validateListingInput({
      title: "سفارش کیک خانگی ویژه",
      description: "کیک خانگی تازه با مواد طبیعی و امکان سفارش در طعم‌های مختلف.",
      categoryId: "sweets-desserts",
      priceToman: "",
      isNegotiable: true,
      preparationStatus: "made_to_order",
      deliveryMethods: ["pickup"],
      city: "تهران",
      neighborhood: "",
      sellerName: "الهام",
      phone: "09123456789",
      whatsapp: "",
      telegram: "",
      eitaa: "",
      instagram: "",
      images: ["/images/listings/listing-14.jpg"],
    });

    expect(Object.keys(errors)).toHaveLength(0);
  });

  it("rejects non-image and oversized uploads (> 5 MB)", () => {
    expect(validateImageFile({ type: "application/pdf", size: 1000 })).toContain("JPG");
    expect(validateImageFile({ type: "image/jpeg", size: 6 * 1024 * 1024 })).toContain("۵ مگابایت");
    expect(validateImageFile({ type: "image/webp", size: 200 * 1024 })).toBeNull();
  });

  it("validates comment body length and optional 1-5 rating", () => {
    expect(validateCommentInput("ab")).toBeTruthy();
    expect(validateCommentInput("عالی بود")).toBeNull();
    expect(validateCommentInput("عالی بود", 5)).toBeNull();
    expect(validateCommentInput("عالی بود", 6)).toBeTruthy();
  });
});

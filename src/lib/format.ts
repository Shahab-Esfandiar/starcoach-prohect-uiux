const persianNumberFormatter = new Intl.NumberFormat("fa-IR");
const persianDecimalFormatter = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const persianDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export function normalizePersianDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function formatPersianNumber(value: number): string {
  return persianNumberFormatter.format(value);
}

export function formatPersianRating(value: number): string {
  return persianDecimalFormatter.format(value);
}

export function formatToman(price: number | null, isNegotiable = false): string {
  if (isNegotiable || price === null) {
    return "توافقی";
  }
  return `${persianNumberFormatter.format(price)} تومان`;
}

export function formatPersianDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return persianDateFormatter.format(date);
}

export function formatPhoneDisplay(phone: string): string {
  const ascii = normalizePersianDigits(phone).replace(/\D/g, "");
  if (ascii.length === 11) {
    return `${ascii.slice(0, 4)}-${ascii.slice(4, 7)}-${ascii.slice(7)}`;
  }
  return phone;
}

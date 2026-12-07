import { format } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";

export type JalaliDateStyle = "short" | "medium" | "long";
export type DateInput = Date | number | string;

const datePatterns: Record<JalaliDateStyle, string> = {
  short: "yyyy/MM/dd",
  medium: "d MMM yyyy",
  long: "EEEE، d MMMM yyyy",
};

const faDigits = "۰۱۲۳۴۵۶۷۸۹";

// Formats Gregorian Date inputs using the Jalali calendar and Persian numerals.
export function formatJalaliDate(
  value: DateInput,
  style: JalaliDateStyle = "medium",
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime()))
    throw new RangeError("Date value is invalid.");

  return format(date, datePatterns[style], { locale: faIR }).replace(
    /\d/g,
    (digit) => faDigits[Number(digit)],
  );
}

// Returns a sortable Latin-digit Jalali date key for filters and selectors.
export function getJalaliDateKey(value: DateInput): string {
  return formatJalaliDate(value, "short")
    .replace(/[۰-۹]/g, (digit) => String(faDigits.indexOf(digit)))
    .replaceAll("/", "-");
}

export function getJalaliMonthKey(value: DateInput): string {
  return getJalaliDateKey(value).slice(0, 7);
}

export function normalizeJalaliDateKey(value: string): string {
  return value
    .trim()
    .replace(/[۰-۹]/g, (digit) => String(faDigits.indexOf(digit)))
    .replace(/[/.]/g, "-")
    .replace(/[^\d-]/g, "")
    .slice(0, 10);
}

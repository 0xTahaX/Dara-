import { describe, expect, it } from "vitest";
import { formatJalaliDate } from "@/lib/format/dates";
import { formatNumberFa, formatToman } from "@/lib/format/numbers";

describe("Persian display formatters", () => {
  it("groups safe integers and uses Persian digits", () => {
    expect(formatNumberFa(1_234_567)).toBe("۱٬۲۳۴٬۵۶۷");
  });

  it("preserves precision for large integer strings and bigint values", () => {
    expect(formatNumberFa("98765432101234567890")).toBe(
      "۹۸٬۷۶۵٬۴۳۲٬۱۰۱٬۲۳۴٬۵۶۷٬۸۹۰",
    );
    expect(formatNumberFa(12345678901234567890n)).toBe(
      "۱۲٬۳۴۵٬۶۷۸٬۹۰۱٬۲۳۴٬۵۶۷٬۸۹۰",
    );
  });

  it("appends the toman unit without modifying the value", () => {
    expect(formatToman("2500000")).toBe("۲٬۵۰۰٬۰۰۰ تومان");
  });

  it("formats a Gregorian Date in the Jalali calendar", () => {
    expect(formatJalaliDate(new Date(2024, 2, 20), "short")).toBe("۱۴۰۳/۰۱/۰۱");
  });

  it("rejects unsafe integer numbers instead of showing rounded values", () => {
    expect(() => formatNumberFa(Number.MAX_SAFE_INTEGER + 1)).toThrow(
      RangeError,
    );
  });
});

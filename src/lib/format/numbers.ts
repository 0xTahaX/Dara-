export type DisplayNumber = number | bigint | string;

const faDigits = "۰۱۲۳۴۵۶۷۸۹";
const persianDigit = (digit: string) => faDigits[Number(digit)];
const minusSign = "−";

// Formats number-like display values with Persian digits and grouped integers.
export function formatNumberFa(value: DisplayNumber): string {
  if (typeof value === "bigint") {
    const sign = value < 0n ? minusSign : "";
    const magnitude = value < 0n ? -value : value;
    return `${sign}${new Intl.NumberFormat("fa-IR").format(magnitude)}`;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new RangeError("Display value must be finite.");
    }
    if (Number.isInteger(value) && !Number.isSafeInteger(value)) {
      throw new RangeError(
        "Pass large integers as bigint or string to preserve precision.",
      );
    }
    const sign = value < 0 ? minusSign : "";
    return `${sign}${new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 20 }).format(Math.abs(value))}`;
  }

  const normalized = value.trim();
  const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(normalized);
  if (!match) {
    throw new TypeError("Display string must be a plain decimal number.");
  }

  const [, sign, integerPart, fractionalPart] = match;
  const integer = BigInt(integerPart);
  const formattedInteger = new Intl.NumberFormat("fa-IR").format(integer);
  const displayedSign = sign === "-" ? minusSign : sign === "+" ? "+" : "";
  if (!fractionalPart) return `${displayedSign}${formattedInteger}`;

  const decimal =
    new Intl.NumberFormat("fa-IR")
      .formatToParts(1.1)
      .find((part) => part.type === "decimal")?.value ?? ".";
  return `${displayedSign}${formattedInteger}${decimal}${fractionalPart.replace(/\d/g, persianDigit)}`;
}

// Adds the currency unit to a value without modifying the amount.
export function formatToman(value: DisplayNumber): string {
  return `${formatNumberFa(value)} تومان`;
}

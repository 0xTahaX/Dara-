import { cn } from "@/lib/utils";
import type { Money } from "./types";
import { formatNumberFa } from "@/lib/format/numbers";

// Displays the amount in an isolated LTR run and lets its unit wrap separately.
export function MoneyText({
  value,
  className,
  showPositiveSign = false,
}: {
  value: Money;
  className?: string;
  showPositiveSign?: boolean;
}) {
  return (
    <span
      dir="rtl"
      className={cn(
        "font-financial inline-flex max-w-full flex-wrap items-baseline gap-x-1",
        className,
      )}
    >
      <bdi dir="ltr" className="whitespace-nowrap">
        {showPositiveSign && value.amount > 0 ? "+" : ""}
        {formatNumberFa(value.amount)}
      </bdi>
      <span className="text-[0.78em] whitespace-nowrap">تومان</span>
    </span>
  );
}

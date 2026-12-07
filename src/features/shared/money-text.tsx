import { cn } from "@/lib/utils";
import type { Money } from "./types";
import { formatToman } from "@/lib/format";

// Renders integer IRT values with the shared Persian Toman formatter.
export function MoneyText({
  value,
  className,
}: {
  value: Money;
  className?: string;
}) {
  return (
    <span dir="rtl" className={cn("font-financial", className)}>
      {formatToman(value.amount)}
    </span>
  );
}

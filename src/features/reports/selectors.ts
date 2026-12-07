import type { Money } from "@/features/shared/types";
import type { MonthlyTrendPoint } from "@/features/transactions/selectors";

// Returns the unrounded signed savings rate; round only in the presentation layer.
export function getSavingsRate(income: Money, net: Money): number {
  if (income.currency !== net.currency) {
    throw new Error("Savings rate cannot combine different currencies.");
  }
  if (income.amount <= 0) return 0;
  return (net.amount / income.amount) * 100;
}

// Selects the best net cash-flow month from an already filtered series.
export function getBestMonth(
  trend: readonly MonthlyTrendPoint[],
): MonthlyTrendPoint | undefined {
  return trend.reduce<MonthlyTrendPoint | undefined>((best, current) => {
    if (!best) return current;
    return current.income - current.expense > best.income - best.expense
      ? current
      : best;
  }, undefined);
}

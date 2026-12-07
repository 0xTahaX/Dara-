import { getJalaliDateKey, getJalaliMonthKey } from "@/lib/format/dates";
import type { Money } from "@/features/shared/types";
import type { Category } from "@/features/categories/types";
import type { Transaction } from "./types";

export type PeriodRange = { startDate: string; endDate: string };
export type PeriodTotals = {
  income: Money;
  expense: Money;
  net: Money;
};

function addInteger(left: number, right: number) {
  const result = left + right;
  if (!Number.isSafeInteger(result)) {
    throw new RangeError("Money total exceeds the safe integer range.");
  }
  return result;
}

function assertAmount(money: Money) {
  if (!Number.isSafeInteger(money.amount) || money.amount < 0) {
    throw new RangeError("Money amounts must be non-negative safe integers.");
  }
}

function isInPeriod(transaction: Transaction, period: PeriodRange) {
  const dateKey = getJalaliDateKey(transaction.date);
  return dateKey >= period.startDate && dateKey <= period.endDate;
}

// Totals active income and expense records inside inclusive Jalali date bounds.
export function getPeriodTotals(
  transactions: readonly Transaction[],
  period: PeriodRange,
): PeriodTotals {
  let income = 0;
  let expense = 0;
  let currency: Money["currency"] = "IRT";

  for (const transaction of transactions) {
    if (
      transaction.status !== "active" ||
      transaction.type === "transfer" ||
      !isInPeriod(transaction, period)
    ) {
      continue;
    }
    assertAmount(transaction.amount);
    if (transaction.amount.currency !== currency) {
      throw new Error("Cannot combine transaction totals across currencies.");
    }
    currency = transaction.amount.currency;

    if (transaction.type === "income") {
      income = addInteger(income, transaction.amount.amount);
    } else {
      expense = addInteger(expense, transaction.amount.amount);
    }
  }

  return {
    income: { amount: income, currency },
    expense: { amount: expense, currency },
    net: { amount: income - expense, currency },
  };
}

export type ExpenseCategoryTotal = {
  category: Category;
  amount: Money;
  percentage: number;
};

export type ExpenseBreakdown = {
  total: Money;
  items: ExpenseCategoryTotal[];
};

// Groups active period expenses; percentages are rounded only for display.
export function getExpenseBreakdownByCategory(
  transactions: readonly Transaction[],
  categories: readonly Category[],
  period: PeriodRange,
): ExpenseBreakdown {
  const totals = new Map<string, number>();
  let totalAmount = 0;
  let currency: Money["currency"] = "IRT";

  for (const transaction of transactions) {
    if (
      transaction.status !== "active" ||
      transaction.type !== "expense" ||
      !isInPeriod(transaction, period)
    ) {
      continue;
    }
    assertAmount(transaction.amount);
    if (transaction.amount.currency !== currency) {
      throw new Error("Cannot combine expenses across currencies.");
    }
    currency = transaction.amount.currency;
    totalAmount = addInteger(totalAmount, transaction.amount.amount);
    totals.set(
      transaction.categoryId,
      addInteger(
        totals.get(transaction.categoryId) ?? 0,
        transaction.amount.amount,
      ),
    );
  }

  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  );
  const items = [...totals.entries()]
    .map(([categoryId, amount]) => {
      const category = categoryById.get(categoryId);
      if (!category) throw new Error(`Missing category: ${categoryId}`);
      const percentage = totalAmount
        ? Number(
            (BigInt(amount) * 10_000n + BigInt(totalAmount) / 2n) /
              BigInt(totalAmount),
          ) / 100
        : 0;
      return { category, amount: { amount, currency }, percentage };
    })
    .sort((left, right) => right.amount.amount - left.amount.amount);

  return { total: { amount: totalAmount, currency }, items };
}

export type MonthlyTrendPoint = {
  month: string;
  income: number;
  expense: number;
};

// Produces integer income/expense totals for each requested Jalali month.
export function getMonthlyTrend(
  transactions: readonly Transaction[],
  monthKeys: readonly string[],
): MonthlyTrendPoint[] {
  const totals = new Map(
    monthKeys.map((month) => [month, { income: 0, expense: 0 }]),
  );

  for (const transaction of transactions) {
    if (transaction.status !== "active" || transaction.type === "transfer") {
      continue;
    }
    assertAmount(transaction.amount);
    const month = getJalaliMonthKey(transaction.date);
    const total = totals.get(month);
    if (!total) continue;

    if (transaction.type === "income") {
      total.income = addInteger(total.income, transaction.amount.amount);
    } else {
      total.expense = addInteger(total.expense, transaction.amount.amount);
    }
  }

  return monthKeys.map((month) => ({ month, ...totals.get(month)! }));
}

// Builds an ordered Jalali month range and correctly crosses year boundaries.
export function getRecentJalaliMonthKeys(
  endMonth: string,
  count: number,
): string[] {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(endMonth);
  if (!match || !Number.isInteger(count) || count < 1) {
    throw new RangeError("Month and count must be valid.");
  }

  const endIndex = Number(match[1]) * 12 + Number(match[2]) - 1;
  return Array.from({ length: count }, (_, index) => {
    const monthIndex = endIndex - count + index + 1;
    const year = Math.floor(monthIndex / 12);
    const month = (monthIndex % 12) + 1;
    return `${year}-${String(month).padStart(2, "0")}`;
  });
}

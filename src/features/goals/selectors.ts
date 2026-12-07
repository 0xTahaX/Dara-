import { addMonths } from "date-fns-jalali";
import { getJalaliMonthKey } from "@/lib/format/dates";
import type { Money } from "@/features/shared/types";
import type { Goal, GoalContribution } from "./types";

function addInteger(left: number, right: number) {
  const result = left + right;
  if (!Number.isSafeInteger(result)) {
    throw new RangeError("Goal total exceeds the safe integer range.");
  }
  return result;
}

function uniqueContributions(contributions: readonly GoalContribution[]) {
  return [...new Map(contributions.map((item) => [item.id, item])).values()];
}

function sumContributions(contributions: readonly GoalContribution[]) {
  let amount = 0;
  let currency: Money["currency"] = "IRT";
  for (const contribution of uniqueContributions(contributions)) {
    if (
      !Number.isSafeInteger(contribution.amount.amount) ||
      contribution.amount.amount < 0
    ) {
      throw new RangeError(
        "Goal contributions must be non-negative integer amounts.",
      );
    }
    if (contribution.amount.currency !== currency) {
      throw new Error("Cannot combine goal contributions across currencies.");
    }
    currency = contribution.amount.currency;
    amount = addInteger(amount, contribution.amount.amount);
  }
  return { amount, currency };
}

// Sums each contribution ID once for a goal.
export function getGoalCurrentAmount(goal: Goal): Money {
  return sumContributions(goal.contributions);
}

// Returns a non-negative outstanding amount.
export function getGoalRemaining(goal: Goal): Money {
  const current = getGoalCurrentAmount(goal);
  return {
    amount: Math.max(0, goal.targetAmount.amount - current.amount),
    currency: goal.targetAmount.currency,
  };
}

// Caps exact progress to the 0–100 range; presentation rounds it for display.
export function getGoalProgressPercent(goal: Goal): number {
  if (
    !Number.isSafeInteger(goal.targetAmount.amount) ||
    goal.targetAmount.amount <= 0
  ) {
    return 0;
  }
  const current = getGoalCurrentAmount(goal).amount;
  const progress = Math.max(0, Math.min(current, goal.targetAmount.amount));
  return (progress / goal.targetAmount.amount) * 100;
}

// Aggregates targets and caps percentage progress at full completion.
export function getOverallGoalProgress(goals: readonly Goal[]) {
  let saved = 0;
  let target = 0;
  let currency: Money["currency"] = "IRT";
  for (const goal of goals) {
    const current = getGoalCurrentAmount(goal);
    if (
      goal.targetAmount.currency !== current.currency ||
      goal.targetAmount.currency !== currency
    ) {
      throw new Error("Cannot combine goal totals across currencies.");
    }
    saved = addInteger(saved, current.amount);
    target = addInteger(target, goal.targetAmount.amount);
    currency = goal.targetAmount.currency;
  }
  const capped = Math.min(saved, target);
  return {
    saved: { amount: saved, currency },
    target: { amount: target, currency },
    percentage: target === 0 ? 0 : (capped / target) * 100,
  };
}

// Totals unique contributions in a Jalali month across all goals.
export function getTotalSavedThisMonth(
  goals: readonly Goal[],
  monthKey: string,
): Money {
  const all = goals.flatMap((goal) => goal.contributions);
  const monthly = uniqueContributions(all).filter(
    (item) => getJalaliMonthKey(item.date) === monthKey,
  );
  return sumContributions(monthly);
}

function jalaliMonthIndex(monthKey: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) throw new RangeError("Jalali month key is invalid.");
  return Number(match[1]) * 12 + Number(match[2]);
}

// Estimates completion using the average monthly contribution; display only.
export function getEstimatedCompletionDate(
  goal: Goal,
  asOf: Date | string,
): Date | undefined {
  const remaining = getGoalRemaining(goal).amount;
  if (remaining === 0) return undefined;

  const contributions = uniqueContributions(goal.contributions);
  const saved = sumContributions(contributions).amount;
  if (saved === 0) return undefined;

  const elapsedMonths = Math.max(
    1,
    jalaliMonthIndex(getJalaliMonthKey(asOf)) -
      jalaliMonthIndex(getJalaliMonthKey(goal.startDate)) +
      1,
  );
  const monthlyAverage = Math.floor(saved / elapsedMonths);
  if (monthlyAverage <= 0) return undefined;

  const monthsNeeded = Number(
    (BigInt(remaining) + BigInt(monthlyAverage) - 1n) / BigInt(monthlyAverage),
  );
  const baseDate = asOf instanceof Date ? asOf : new Date(asOf);
  if (Number.isNaN(baseDate.getTime()))
    throw new RangeError("Estimate date is invalid.");
  return addMonths(baseDate, monthsNeeded);
}

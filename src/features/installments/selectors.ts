import { addDays } from "date-fns-jalali";
import { getJalaliDateKey } from "@/lib/format/dates";
import type { Money } from "@/features/shared/types";
import type {
  Installment,
  InstallmentPayment,
  InstallmentPlan,
  InstallmentPlanStatus,
  QuickPayCandidate,
} from "./types";

function addInteger(left: number, right: number) {
  const result = left + right;
  if (!Number.isSafeInteger(result)) {
    throw new RangeError("Installment total exceeds the safe integer range.");
  }
  return result;
}

function uniquePayments(payments: readonly InstallmentPayment[]) {
  return [
    ...new Map(payments.map((payment) => [payment.id, payment])).values(),
  ];
}

function validateMoney(value: Money) {
  if (!Number.isSafeInteger(value.amount) || value.amount < 0) {
    throw new RangeError("Installment amounts must be non-negative integers.");
  }
}

// Sums only distinct installment payments; prepayments are kept separately on plans.
export function getInstallmentPaidAmount(
  installment: Installment,
  payments: readonly InstallmentPayment[],
): Money {
  let amount = 0;
  for (const payment of uniquePayments(payments)) {
    if (
      payment.kind !== "installment" ||
      payment.installmentId !== installment.id
    ) {
      continue;
    }
    validateMoney(payment.amount);
    if (payment.amount.currency !== installment.amount.currency) {
      throw new Error("Cannot combine installment amounts across currencies.");
    }
    amount = addInteger(amount, payment.amount.amount);
  }
  if (amount > installment.amount.amount) {
    throw new RangeError(
      "Installment payments cannot exceed the scheduled amount.",
    );
  }
  return { amount, currency: installment.amount.currency };
}

// Counts the plan prepayment once, then adds its distinct actual installment payments.
export function getPlanPaidTotal(
  plan: InstallmentPlan,
  installments: readonly Installment[],
  payments: readonly InstallmentPayment[],
): Money {
  validateMoney(plan.totalAmount);
  validateMoney(plan.prepayment);
  if (plan.totalAmount.currency !== plan.prepayment.currency) {
    throw new Error("Plan totals cannot mix currencies.");
  }

  let amount = plan.prepaymentTransactionId ? plan.prepayment.amount : 0;
  for (const installment of installments.filter(
    (item) => item.planId === plan.id,
  )) {
    amount = addInteger(
      amount,
      getInstallmentPaidAmount(installment, payments).amount,
    );
  }
  if (amount > plan.totalAmount.amount) {
    throw new RangeError("Paid plan total cannot exceed the plan amount.");
  }
  return { amount, currency: plan.totalAmount.currency };
}

// Keeps plan balances non-negative even when a goal is overfunded in old mock data.
export function getPlanRemaining(
  plan: InstallmentPlan,
  installments: readonly Installment[],
  payments: readonly InstallmentPayment[],
): Money {
  const paid = getPlanPaidTotal(plan, installments, payments);
  return {
    amount: Math.max(0, plan.totalAmount.amount - paid.amount),
    currency: plan.totalAmount.currency,
  };
}

export function getInstallmentRemaining(
  installment: Installment,
  payments: readonly InstallmentPayment[],
): Money {
  const paid = getInstallmentPaidAmount(installment, payments);
  return {
    amount: Math.max(0, installment.amount.amount - paid.amount),
    currency: installment.amount.currency,
  };
}

// Derives status from real payment records and the Jalali due-date boundary.
export function getInstallmentStatus(
  installment: Installment,
  payments: readonly InstallmentPayment[],
  asOf: Date | string,
) {
  const paid = getInstallmentPaidAmount(installment, payments).amount;
  if (paid >= installment.amount.amount) return "paid" as const;
  if (paid > 0) return "partial" as const;
  const due = getJalaliDateKey(installment.dueDate);
  const today = getJalaliDateKey(asOf);
  if (due < today) return "overdue" as const;
  if (due === today) return "due" as const;
  return "pending" as const;
}

// Returns active, waiting, completed, or cancelled from payments and schedule.
export function getPlanStatus(
  plan: InstallmentPlan,
  installments: readonly Installment[],
  payments: readonly InstallmentPayment[],
  asOf: Date | string,
): InstallmentPlanStatus | "waiting" {
  if (plan.status === "cancelled") return "cancelled";
  if (getPlanRemaining(plan, installments, payments).amount === 0) {
    return "completed";
  }
  const remainingItems = installments.filter(
    (item) =>
      item.planId === plan.id &&
      getInstallmentRemaining(item, payments).amount > 0,
  );
  return remainingItems.every((item) => {
    const status = getInstallmentStatus(item, payments, asOf);
    return status === "pending" || status === "due";
  })
    ? "waiting"
    : "active";
}

export type InstallmentDue = {
  plan: InstallmentPlan;
  installment: Installment;
  remaining: Money;
};

function parseDate(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime()))
    throw new RangeError("Installment date is invalid.");
  return date;
}

// Lists unpaid items due today through the next 30 days.
export function getUpcomingInstallments(
  plans: readonly InstallmentPlan[],
  installments: readonly Installment[],
  payments: readonly InstallmentPayment[],
  asOf: Date | string,
  days = 30,
): InstallmentDue[] {
  const start = getJalaliDateKey(asOf);
  const end = getJalaliDateKey(addDays(parseDate(asOf), days));
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  return installments
    .filter((item) => {
      const plan = planById.get(item.planId);
      const due = getJalaliDateKey(item.dueDate);
      return (
        plan &&
        plan.status !== "cancelled" &&
        due >= start &&
        due <= end &&
        getInstallmentRemaining(item, payments).amount > 0
      );
    })
    .map((installment) => ({
      plan: planById.get(installment.planId)!,
      installment,
      remaining: getInstallmentRemaining(installment, payments),
    }))
    .sort((left, right) =>
      getJalaliDateKey(left.installment.dueDate).localeCompare(
        getJalaliDateKey(right.installment.dueDate),
      ),
    );
}

// Lists due-but-unpaid installments without treating them as cash expenses.
export function getOverdueInstallments(
  plans: readonly InstallmentPlan[],
  installments: readonly Installment[],
  payments: readonly InstallmentPayment[],
  asOf: Date | string,
): InstallmentDue[] {
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  return installments
    .filter((item) => {
      const plan = planById.get(item.planId);
      return (
        plan &&
        plan.status !== "cancelled" &&
        getInstallmentStatus(item, payments, asOf) === "overdue"
      );
    })
    .map((installment) => ({
      plan: planById.get(installment.planId)!,
      installment,
      remaining: getInstallmentRemaining(installment, payments),
    }));
}

// Validates a quick-payment request before it can be shown as accepted.
export function validateInstallmentPayment(
  installment: Installment,
  payments: readonly InstallmentPayment[],
  candidate: QuickPayCandidate,
): string | undefined {
  if (!candidate.paymentId.trim()) return "شناسهٔ پرداخت معتبر نیست.";
  if (payments.some((payment) => payment.id === candidate.paymentId)) {
    return "این پرداخت قبلاً ثبت شده است.";
  }
  if (
    !Number.isSafeInteger(candidate.amount.amount) ||
    candidate.amount.amount <= 0
  ) {
    return "مبلغ پرداخت باید عدد صحیح و بزرگ‌تر از صفر باشد.";
  }
  if (candidate.amount.currency !== installment.amount.currency) {
    return "واحد پول پرداخت با قسط سازگار نیست.";
  }
  if (
    candidate.amount.amount >
    getInstallmentRemaining(installment, payments).amount
  ) {
    return "مبلغ پرداخت از ماندهٔ قسط بیشتر است.";
  }
  return undefined;
}

export type InstallmentOverview = {
  totalPlans: number;
  activeInstallmentsAmount: Money;
  upcomingAmount: Money;
  paidAmount: Money;
  totalAmount: Money;
  paidPercent: number;
  counts: {
    active: number;
    waiting: number;
    completed: number;
    cancelled: number;
  };
};

// Aggregates exact money totals first; the UI rounds the returned percentage.
export function getInstallmentOverview(
  plans: readonly InstallmentPlan[],
  installments: readonly Installment[],
  payments: readonly InstallmentPayment[],
  asOf: Date | string,
): InstallmentOverview {
  let activeAmount = 0;
  let paidAmount = 0;
  let totalAmount = 0;
  const counts = { active: 0, waiting: 0, completed: 0, cancelled: 0 };
  for (const plan of plans) {
    const status = getPlanStatus(plan, installments, payments, asOf);
    counts[status] += 1;
    totalAmount = addInteger(totalAmount, plan.totalAmount.amount);
    paidAmount = addInteger(
      paidAmount,
      getPlanPaidTotal(plan, installments, payments).amount,
    );
    if (status === "active" || status === "waiting") {
      for (const installment of installments.filter(
        (item) => item.planId === plan.id,
      )) {
        activeAmount = addInteger(
          activeAmount,
          getInstallmentRemaining(installment, payments).amount,
        );
      }
    }
  }
  const upcomingAmount = getUpcomingInstallments(
    plans,
    installments,
    payments,
    asOf,
  ).reduce((sum, item) => addInteger(sum, item.remaining.amount), 0);
  const paidPercent = totalAmount
    ? (Math.min(paidAmount, totalAmount) / totalAmount) * 100
    : 0;

  return {
    totalPlans: plans.length,
    activeInstallmentsAmount: { amount: activeAmount, currency: "IRT" },
    upcomingAmount: { amount: upcomingAmount, currency: "IRT" },
    paidAmount: { amount: paidAmount, currency: "IRT" },
    totalAmount: { amount: totalAmount, currency: "IRT" },
    paidPercent,
    counts,
  };
}

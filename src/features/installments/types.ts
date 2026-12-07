import type { Money } from "@/features/shared/types";

export type InstallmentPlanStatus = "active" | "completed" | "cancelled";
export type InstallmentItemStatus =
  "pending" | "due" | "overdue" | "partial" | "paid";
export type InstallmentPaymentKind = "prepayment" | "installment";

export type InstallmentPlan = {
  id: string;
  title: string;
  store: string;
  totalAmount: Money;
  prepayment: Money;
  prepaymentTransactionId: string | null;
  installmentCount: number;
  startDate: string;
  status: InstallmentPlanStatus;
};

export type Installment = {
  id: string;
  planId: string;
  dueDate: string;
  amount: Money;
  paidAmount: Money;
  status: InstallmentItemStatus;
};

export type InstallmentPayment = {
  id: string;
  planId: string;
  installmentId: string | null;
  kind: InstallmentPaymentKind;
  date: string;
  amount: Money;
  transactionId: string;
};

export type QuickPayCandidate = {
  paymentId: string;
  amount: Money;
};

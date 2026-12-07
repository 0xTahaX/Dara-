import {
  MOCK_INSTALLMENTS,
  MOCK_INSTALLMENT_PAYMENTS,
  MOCK_INSTALLMENT_PLANS,
} from "./mock-data";
import type { Installment, InstallmentPayment, InstallmentPlan } from "./types";

export interface InstallmentsRepository {
  listPlans(): Promise<InstallmentPlan[]>;
  listInstallments(): Promise<Installment[]>;
  listPayments(): Promise<InstallmentPayment[]>;
}

// Supplies cloned mock plan, schedule, and payment records behind one interface.
export class MockInstallmentsRepository implements InstallmentsRepository {
  async listPlans() {
    return MOCK_INSTALLMENT_PLANS.map((plan) => ({
      ...plan,
      totalAmount: { ...plan.totalAmount },
      prepayment: { ...plan.prepayment },
    }));
  }

  async listInstallments() {
    return MOCK_INSTALLMENTS.map((item) => ({
      ...item,
      amount: { ...item.amount },
      paidAmount: { ...item.paidAmount },
    }));
  }

  async listPayments() {
    return MOCK_INSTALLMENT_PAYMENTS.map((payment) => ({
      ...payment,
      amount: { ...payment.amount },
    }));
  }
}

export const installmentsRepository: InstallmentsRepository =
  new MockInstallmentsRepository();

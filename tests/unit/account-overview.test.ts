import { describe, expect, it } from "vitest";
import { accountsRepository } from "@/features/accounts/repository";
import {
  getAccountOverview,
  getTotalBalance,
} from "@/features/accounts/selectors";
import { transactionsRepository } from "@/features/transactions/repository";

describe("mock account overview", () => {
  it("reconciles account-page totals and shares the dashboard total source", async () => {
    const [accounts, transactions] = await Promise.all([
      accountsRepository.list(),
      transactionsRepository.list(),
    ]);
    const overview = getAccountOverview(accounts, transactions);
    const sumOfAccountBalances = overview.balances.reduce(
      (sum, item) => sum + item.balance.amount,
      0,
    );

    expect(overview.total).toEqual({
      amount: sumOfAccountBalances,
      currency: "IRT",
    });
    expect(overview.total).toEqual(getTotalBalance(accounts, transactions));
    expect(
      overview.cash.amount + overview.wallets.amount + overview.banks.amount,
    ).toBe(overview.total.amount);
  });
});

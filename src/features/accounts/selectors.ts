import type { Money } from "@/features/shared/types";
import type { Transaction } from "@/features/transactions/types";
import type { Account, AccountType } from "./types";

function assertMoney(money: Money) {
  if (!Number.isSafeInteger(money.amount) || money.amount < 0) {
    throw new RangeError("Money amounts must be non-negative safe integers.");
  }
}

function addInteger(left: number, right: number) {
  const result = left + right;
  if (!Number.isSafeInteger(result)) {
    throw new RangeError("Money total exceeds the safe integer range.");
  }
  return result;
}

// Applies active income, expense, and transfer movements to an account balance.
export function getAccountBalance(
  account: Account,
  transactions: readonly Transaction[],
): Money {
  assertMoney(account.openingBalance);
  let amount = account.openingBalance.amount;

  for (const transaction of transactions) {
    const affectsAccount =
      (transaction.type === "transfer" &&
        (transaction.fromAccountId === account.id ||
          transaction.toAccountId === account.id)) ||
      (transaction.type !== "transfer" && transaction.accountId === account.id);

    if (!affectsAccount || transaction.status !== "active") continue;
    assertMoney(transaction.amount);
    if (transaction.amount.currency !== account.openingBalance.currency) {
      throw new Error("Cannot combine balances with different currencies.");
    }

    if (transaction.type === "income" && transaction.accountId === account.id) {
      amount = addInteger(amount, transaction.amount.amount);
    } else if (
      transaction.type === "expense" &&
      transaction.accountId === account.id
    ) {
      amount = addInteger(amount, -transaction.amount.amount);
    } else if (
      transaction.type === "transfer" &&
      transaction.fromAccountId === account.id
    ) {
      amount = addInteger(amount, -transaction.amount.amount);
    } else if (
      transaction.type === "transfer" &&
      transaction.toAccountId === account.id
    ) {
      amount = addInteger(amount, transaction.amount.amount);
    }
  }

  return { amount, currency: account.openingBalance.currency };
}

// Sums account balances only when all accounts share one currency.
export function getTotalBalance(
  accounts: readonly Account[],
  transactions: readonly Transaction[],
): Money {
  const currency = accounts[0]?.openingBalance.currency ?? "IRT";
  let amount = 0;

  for (const account of accounts) {
    if (account.openingBalance.currency !== currency) {
      throw new Error("Cannot total account balances across currencies.");
    }
    amount = addInteger(
      amount,
      getAccountBalance(account, transactions).amount,
    );
  }

  return { amount, currency };
}

export type AccountOverview = {
  balances: Array<{ account: Account; balance: Money }>;
  total: Money;
  cash: Money;
  wallets: Money;
  banks: Money;
};

// Derives the page-wide and per-type totals from one account ledger source.
export function getAccountOverview(
  accounts: readonly Account[],
  transactions: readonly Transaction[],
): AccountOverview {
  const totalByType = (type: AccountType) =>
    getTotalBalance(
      accounts.filter((account) => account.type === type),
      transactions,
    );

  return {
    balances: accounts.map((account) => ({
      account,
      balance: getAccountBalance(account, transactions),
    })),
    total: getTotalBalance(accounts, transactions),
    cash: totalByType("cash"),
    wallets: totalByType("wallet"),
    banks: totalByType("bank"),
  };
}

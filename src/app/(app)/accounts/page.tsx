import { accountsRepository } from "@/features/accounts/repository";
import {
  getAccountBalance,
  getTotalBalance,
} from "@/features/accounts/selectors";
import type { AccountType } from "@/features/accounts/types";
import { transactionsRepository } from "@/features/transactions/repository";
import { AccountsPageClient } from "@/features/accounts/accounts-page-client";
import { getJalaliDateKey } from "@/lib/format/dates";

export default async function AccountsPage() {
  const [accounts, transactions] = await Promise.all([
    accountsRepository.list(),
    transactionsRepository.list(),
  ]);
  const accountSummaries = accounts.map((account) => ({
    account,
    balance: getAccountBalance(account, transactions),
  }));
  const sumType = (type: AccountType) =>
    getTotalBalance(
      accounts.filter((account) => account.type === type),
      transactions,
    );
  const recentMovements = [...transactions]
    .sort((left, right) =>
      getJalaliDateKey(right.date).localeCompare(getJalaliDateKey(left.date)),
    )
    .slice(0, 6);

  return (
    <AccountsPageClient
      accounts={accountSummaries}
      transactions={transactions}
      recentMovements={recentMovements}
      summary={{
        total: getTotalBalance(accounts, transactions),
        cash: sumType("cash"),
        wallets: sumType("wallet"),
        banks: sumType("bank"),
      }}
    />
  );
}

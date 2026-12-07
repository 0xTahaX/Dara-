import { accountsRepository } from "@/features/accounts/repository";
import { getAccountOverview } from "@/features/accounts/selectors";
import { transactionsRepository } from "@/features/transactions/repository";
import { AccountsPageClient } from "@/features/accounts/accounts-page-client";
import { getJalaliDateKey } from "@/lib/format/dates";

export default async function AccountsPage() {
  const [accounts, transactions] = await Promise.all([
    accountsRepository.list(),
    transactionsRepository.list(),
  ]);
  const overview = getAccountOverview(accounts, transactions);
  const recentMovements = [...transactions]
    .sort((left, right) =>
      getJalaliDateKey(right.date).localeCompare(getJalaliDateKey(left.date)),
    )
    .slice(0, 6);

  return (
    <AccountsPageClient
      accounts={overview.balances}
      transactions={transactions}
      recentMovements={recentMovements}
      summary={{
        total: overview.total,
        cash: overview.cash,
        wallets: overview.wallets,
        banks: overview.banks,
      }}
    />
  );
}

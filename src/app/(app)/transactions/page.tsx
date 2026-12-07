import { accountsRepository } from "@/features/accounts/repository";
import { categoriesRepository } from "@/features/categories/repository";
import { transactionsRepository } from "@/features/transactions/repository";
import { getRecentJalaliMonthKeys } from "@/features/transactions/selectors";
import { getJalaliMonthKey } from "@/lib/format/dates";
import { TransactionsPageClient } from "@/features/transactions/transactions-page-client";

export default async function TransactionsPage() {
  const [transactions, accounts, categories] = await Promise.all([
    transactionsRepository.list(),
    accountsRepository.list(),
    categoriesRepository.list(),
  ]);
  const monthKeys = getRecentJalaliMonthKeys(getJalaliMonthKey(new Date()), 3);
  const period = {
    startDate: `${monthKeys[0]}-01`,
    endDate: `${monthKeys[monthKeys.length - 1]}-31`,
  };

  return (
    <TransactionsPageClient
      transactions={transactions}
      accounts={accounts}
      categories={categories}
      period={period}
    />
  );
}

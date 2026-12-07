import { accountsRepository } from "@/features/accounts/repository";
import {
  getAccountBalance,
  getTotalBalance,
} from "@/features/accounts/selectors";
import { categoriesRepository } from "@/features/categories/repository";
import { goalsRepository } from "@/features/goals/repository";
import { ReportsPageClient } from "@/features/reports/reports-page-client";
import { transactionsRepository } from "@/features/transactions/repository";
import { getJalaliMonthKey } from "@/lib/format/dates";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const [transactions, accounts, categories, goals] = await Promise.all([
    transactionsRepository.list(),
    accountsRepository.list(),
    categoriesRepository.list(),
    goalsRepository.list(),
  ]);

  const accountSummaries = accounts.map((account) => ({
    account,
    balance: getAccountBalance(account, transactions),
  }));

  return (
    <ReportsPageClient
      transactions={transactions}
      categories={categories}
      goals={goals}
      currentMonth={getJalaliMonthKey(new Date())}
      accountSummaries={accountSummaries}
      accountBalance={getTotalBalance(accounts, transactions)}
    />
  );
}

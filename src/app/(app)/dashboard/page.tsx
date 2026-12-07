import { formatJalaliDate, getJalaliMonthKey } from "@/lib/format/dates";
import { currentUser } from "@/lib/mock/current-user";
import { accountsRepository } from "@/features/accounts/repository";
import { getAccountOverview } from "@/features/accounts/selectors";
import { categoriesRepository } from "@/features/categories/repository";
import {
  getPeriodTotals,
  getRecentJalaliMonthKeys,
  getMonthlyTrend,
  getExpenseBreakdownByCategory,
} from "@/features/transactions/selectors";
import { transactionsRepository } from "@/features/transactions/repository";
import { DashboardClient } from "@/features/dashboard/dashboard-client";

export default async function DashboardPage() {
  const [accounts, transactions, categories] = await Promise.all([
    accountsRepository.list(),
    transactionsRepository.list(),
    categoriesRepository.list(),
  ]);
  const accountOverview = getAccountOverview(accounts, transactions);
  const monthKey = getJalaliMonthKey(new Date());
  const period = { startDate: `${monthKey}-01`, endDate: `${monthKey}-31` };
  const monthKeys = getRecentJalaliMonthKeys(monthKey, 12);
  const recentTransactions = [...transactions].sort((left, right) =>
    right.date.localeCompare(left.date),
  );

  return (
    <DashboardClient
      userName={currentUser.name}
      today={formatJalaliDate(new Date(), "long")}
      totalBalance={accountOverview.total}
      monthTotals={getPeriodTotals(transactions, period)}
      trend={getMonthlyTrend(transactions, monthKeys)}
      expenseBreakdown={getExpenseBreakdownByCategory(
        transactions,
        categories,
        period,
      )}
      recentTransactions={recentTransactions.slice(0, 5)}
      categories={categories}
    />
  );
}

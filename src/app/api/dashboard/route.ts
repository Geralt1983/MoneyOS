import { NextResponse } from 'next/server';
import {
  getAccounts,
  getTransactions,
  getCategories,
  getRecurringTransactions,
  getNetWorthSnapshots,
  getCategorySpending,
  getTotalBudget,
} from '@/lib/db';
import { calculateNetWorth, getCurrentMonth } from '@/lib/utils';

export async function GET() {
  try {
    const month = getCurrentMonth();
    const [accounts, transactions, categories, recurring, netWorthHistory] = await Promise.all([
      getAccounts(),
      getTransactions({ isReviewed: false, limit: 25 }),
      getCategories(),
      getRecurringTransactions(),
      getNetWorthSnapshots(30),
    ]);

    // Calculate net worth
    const { assets, debts, netWorth } = calculateNetWorth(accounts);

    // Calculate net worth changes (would compare to previous period)
    const assetsChange = -42.82; // Placeholder - would calculate from history
    const debtsChange = 999; // Placeholder

    // Get monthly spending
    const categorySpending = await getCategorySpending(month);
    const totalSpent = categorySpending.reduce((sum, s) => sum + s.spent, 0);
    const totalBudget = await getTotalBudget();

    // Create spending chart data (last 30 days cumulative)
    const spendingChartData = generateSpendingChartData(transactions);

    // Top categories
    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const topCategories = categorySpending
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 5)
      .map((s) => {
        const cat = categoryMap.get(s.categoryId);
        return {
          categoryId: s.categoryId,
          name: cat?.name || 'Uncategorized',
          icon: cat?.icon || '📦',
          spent: s.spent,
        };
      });

    // Upcoming bills
    const today = new Date().toISOString().split('T')[0];
    const twoWeeksFromNow = new Date();
    twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14);
    const twoWeeksStr = twoWeeksFromNow.toISOString().split('T')[0];

    const upcomingBills = recurring
      .filter((r) => r.isActive && r.nextDate <= twoWeeksStr)
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate));

    return NextResponse.json({
      monthlySpending: {
        spent: totalSpent,
        budget: totalBudget || 11389, // Default budget if none set
        overBudget: Math.max(0, totalSpent - (totalBudget || 11389)),
        chartData: spendingChartData,
      },
      netWorth: {
        assets,
        debts,
        netWorth,
        assetsChange,
        debtsChange,
        chartData: netWorthHistory,
      },
      topCategories,
      transactionsToReview: transactions.slice(0, 10),
      upcomingBills,
    });
  } catch (error) {
    console.error('Error getting dashboard data:', error);
    return NextResponse.json(
      { error: 'Failed to get dashboard data' },
      { status: 500 }
    );
  }
}

function generateSpendingChartData(
  transactions: { date: string; amount: number }[]
): { date: string; amount: number }[] {
  const now = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const dailySpending: Record<string, number> = {};

  // Initialize all days
  for (let d = new Date(thirtyDaysAgo); d <= now; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    dailySpending[dateStr] = 0;
  }

  // Sum transactions by day
  for (const t of transactions) {
    if (t.date >= thirtyDaysAgo.toISOString().split('T')[0] && t.amount > 0) {
      dailySpending[t.date] = (dailySpending[t.date] || 0) + t.amount;
    }
  }

  // Convert to cumulative
  const sortedDates = Object.keys(dailySpending).sort();
  let cumulative = 0;
  return sortedDates.map((date) => {
    cumulative += dailySpending[date];
    return { date, amount: cumulative };
  });
}

'use client';

import { useEffect, useState } from 'react';
import MonthlySpendingCard from '@/components/MonthlySpendingCard';
import NetWorthCard from '@/components/NetWorthCard';
import TransactionsToReview from '@/components/TransactionsToReview';
import TopCategoriesCard from '@/components/TopCategoriesCard';
import UpcomingBillsCard from '@/components/UpcomingBillsCard';
import type { DashboardData } from '@/types';

// Demo data matching your Copilot screenshots
const demoData: DashboardData = {
  monthlySpending: {
    spent: 12953,
    budget: 11389,
    overBudget: 1564,
    chartData: generateSpendingChart(),
  },
  netWorth: {
    assets: 4595,
    debts: 583753,
    assetsChange: -42.82,
    debtsChange: 999,
    chartData: generateNetWorthChart(),
  },
  topCategories: [
    { categoryId: '1', name: 'Shops', icon: '🛍️', spent: 3458 },
    { categoryId: '2', name: 'Restaurants', icon: '🍔', spent: 2152 },
    { categoryId: '3', name: 'Christmas', icon: '🎄', spent: 1560 },
    { categoryId: '4', name: 'Car', icon: '🚗', spent: 732 },
    { categoryId: '5', name: 'Utilities', icon: '📞', spent: 661 },
  ],
  transactionsToReview: [
    { id: '1', plaidTransactionId: 'p1', accountId: 'a1', amount: 4.34, isoCurrencyCode: 'USD', date: '2024-12-16', authorizedDate: null, name: 'Walmart', merchantName: 'Walmart', merchantLogo: null, category: 'Shops', categoryId: null, pending: false, paymentChannel: 'in store', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '2', plaidTransactionId: 'p2', accountId: 'a1', amount: 64.00, isoCurrencyCode: 'USD', date: '2024-12-16', authorizedDate: null, name: 'Amazon', merchantName: 'Amazon', merchantLogo: null, category: 'Shops', categoryId: null, pending: false, paymentChannel: 'online', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '3', plaidTransactionId: 'p3', accountId: 'a1', amount: 32.01, isoCurrencyCode: 'USD', date: '2024-12-16', authorizedDate: null, name: 'Amazon', merchantName: 'Amazon', merchantLogo: null, category: 'Shops', categoryId: null, pending: false, paymentChannel: 'online', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '4', plaidTransactionId: 'p4', accountId: 'a1', amount: 12.17, isoCurrencyCode: 'USD', date: '2024-12-16', authorizedDate: null, name: 'Amazon', merchantName: 'Amazon', merchantLogo: null, category: 'Shops', categoryId: null, pending: false, paymentChannel: 'online', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '5', plaidTransactionId: 'p5', accountId: 'a1', amount: 16.00, isoCurrencyCode: 'USD', date: '2024-12-16', authorizedDate: null, name: 'L Time Dat...', merchantName: 'L Time Date', merchantLogo: null, category: 'Other', categoryId: null, pending: false, paymentChannel: 'online', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '6', plaidTransactionId: 'p6', accountId: 'a1', amount: 50.37, isoCurrencyCode: 'USD', date: '2024-12-15', authorizedDate: null, name: 'Walmart', merchantName: 'Walmart', merchantLogo: null, category: 'Shops', categoryId: null, pending: false, paymentChannel: 'in store', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '7', plaidTransactionId: 'p7', accountId: 'a1', amount: 12.56, isoCurrencyCode: 'USD', date: '2024-12-15', authorizedDate: null, name: 'Walmart', merchantName: 'Walmart', merchantLogo: null, category: 'Shops', categoryId: null, pending: false, paymentChannel: 'in store', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '8', plaidTransactionId: 'p8', accountId: 'a1', amount: 130.00, isoCurrencyCode: 'USD', date: '2024-12-15', authorizedDate: null, name: 'Therapy', merchantName: 'Therapy', merchantLogo: null, category: 'Medical', categoryId: null, pending: false, paymentChannel: 'online', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '9', plaidTransactionId: 'p9', accountId: 'a1', amount: 100.00, isoCurrencyCode: 'USD', date: '2024-12-15', authorizedDate: null, name: 'Transfer To C...', merchantName: 'Transfer', merchantLogo: null, category: 'Transfer', categoryId: null, pending: false, paymentChannel: 'other', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
    { id: '10', plaidTransactionId: 'p10', accountId: 'a1', amount: 99.26, isoCurrencyCode: 'USD', date: '2024-12-15', authorizedDate: null, name: 'Youtube', merchantName: 'Youtube', merchantLogo: null, category: 'Entertainment', categoryId: null, pending: false, paymentChannel: 'online', isReviewed: false, isRecurring: false, recurringId: null, notes: null, createdAt: '' },
  ],
  upcomingBills: [
    { id: 'r1', name: 'Secu Foundation', merchantName: 'Secu Foundation', merchantLogo: null, amount: 1.00, frequency: 'monthly', nextDate: '2024-12-01', categoryId: null, accountId: null, isActive: true, isPaid: true, lastPaidDate: '2024-12-01', createdAt: '' },
    { id: 'r2', name: 'Spectrum', merchantName: 'Spectrum', merchantLogo: null, amount: 125.00, frequency: 'monthly', nextDate: '2024-12-01', categoryId: null, accountId: null, isActive: true, isPaid: true, lastPaidDate: '2024-12-01', createdAt: '' },
    { id: 'r3', name: 'At&t', merchantName: 'AT&T', merchantLogo: null, amount: 25.00, frequency: 'monthly', nextDate: '2024-12-10', categoryId: null, accountId: null, isActive: true, isPaid: false, lastPaidDate: null, createdAt: '' },
    { id: 'r4', name: 'L Date Go...', merchantName: 'L Date', merchantLogo: null, amount: 18.14, frequency: 'monthly', nextDate: '2024-12-10', categoryId: null, accountId: null, isActive: true, isPaid: false, lastPaidDate: null, createdAt: '' },
    { id: 'r5', name: 'Verizon', merchantName: 'Verizon', merchantLogo: null, amount: 162.41, frequency: 'monthly', nextDate: '2024-12-18', categoryId: null, accountId: null, isActive: true, isPaid: false, lastPaidDate: null, createdAt: '' },
    { id: 'r6', name: 'Apple.co...', merchantName: 'Apple', merchantLogo: null, amount: 4.27, frequency: 'monthly', nextDate: '2024-12-19', categoryId: null, accountId: null, isActive: true, isPaid: false, lastPaidDate: null, createdAt: '' },
    { id: 'r7', name: 'Mohela', merchantName: 'Mohela', merchantLogo: null, amount: 246.40, frequency: 'monthly', nextDate: '2024-12-20', categoryId: null, accountId: null, isActive: true, isPaid: false, lastPaidDate: null, createdAt: '' },
    { id: 'r8', name: 'Spotify', merchantName: 'Spotify', merchantLogo: null, amount: 12.80, frequency: 'monthly', nextDate: '2024-12-20', categoryId: null, accountId: null, isActive: true, isPaid: false, lastPaidDate: null, createdAt: '' },
  ],
};

function generateSpendingChart() {
  const data = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);
  let cumulative = 0;
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    cumulative += Math.random() * 500 + 100;
    data.push({
      date: date.toISOString().split('T')[0],
      amount: Math.round(cumulative),
    });
  }
  return data;
}

function generateNetWorthChart() {
  const data = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 7);
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const assets = 4595 + Math.random() * 500 - 250;
    const debts = 583753 + (i * 1000);
    data.push({
      id: `nw-${i}`,
      date: date.toISOString().split('T')[0],
      assets,
      debts,
      netWorth: assets - debts,
    });
  }
  return data;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // For now, use demo data
    // Later: fetch('/api/dashboard').then(r => r.json()).then(setData)
    setData(demoData);
    setLoading(false);
  }, []);

  const handleMarkReviewed = async (ids: string[]) => {
    await fetch('/api/transactions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markReviewed: true, ids }),
    });
    // Refresh data
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-48 w-full" />
        <div className="grid grid-cols-2 gap-6">
          <div className="skeleton h-64" />
          <div className="skeleton h-64" />
        </div>
      </div>
    );
  }

  if (!data) {
    return <div>Failed to load dashboard</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-xl font-semibold flex items-center gap-2">
        <span className="text-[var(--text-muted)]">📊</span> Dashboard
      </h1>

      {/* Monthly Spending */}
      <MonthlySpendingCard
        spent={data.monthlySpending.spent}
        budget={data.monthlySpending.budget}
        overBudget={data.monthlySpending.overBudget}
        chartData={data.monthlySpending.chartData}
      />

      {/* Transactions to Review */}
      <TransactionsToReview
        transactions={data.transactionsToReview}
        total={25}
        onMarkReviewed={handleMarkReviewed}
      />

      {/* Net Worth */}
      <NetWorthCard
        assets={data.netWorth.assets}
        debts={data.netWorth.debts}
        assetsChange={data.netWorth.assetsChange}
        debtsChange={data.netWorth.debtsChange}
        chartData={data.netWorth.chartData}
      />

      {/* Top Categories */}
      <TopCategoriesCard categories={data.topCategories} />

      {/* Upcoming Bills */}
      <UpcomingBillsCard bills={data.upcomingBills} />
    </div>
  );
}

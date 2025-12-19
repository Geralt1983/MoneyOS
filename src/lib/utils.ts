import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactCurrency(amount: number): string {
  if (Math.abs(amount) >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  }
  if (Math.abs(amount) >= 1000) {
    return `$${(amount / 1000).toFixed(1)}K`;
  }
  return formatCurrency(amount);
}

export function formatPercent(value: number): string {
  const formatted = Math.abs(value) > 999 ? '999+' : value.toFixed(2);
  return `${value >= 0 ? '↗' : '↘'} ${formatted}%`;
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffTime = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return formatShortDate(d);
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthName(month: string): string {
  const [year, m] = month.split('-');
  const date = new Date(parseInt(year), parseInt(m) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long' });
}

export function groupTransactionsByDate<T extends { date: string }>(
  transactions: T[]
): Map<string, T[]> {
  const grouped = new Map<string, T[]>();

  for (const transaction of transactions) {
    const date = transaction.date;
    if (!grouped.has(date)) {
      grouped.set(date, []);
    }
    grouped.get(date)!.push(transaction);
  }

  return grouped;
}

export function calculateNetWorth(
  accounts: { type: string; currentBalance: number | null }[]
): { assets: number; debts: number; netWorth: number } {
  let assets = 0;
  let debts = 0;

  for (const account of accounts) {
    const balance = account.currentBalance || 0;
    if (account.type === 'credit' || account.type === 'loan') {
      debts += Math.abs(balance);
    } else {
      assets += balance;
    }
  }

  return { assets, debts, netWorth: assets - debts };
}

export function getAccountTypeIcon(type: string): string {
  switch (type) {
    case 'depository':
      return '🏦';
    case 'credit':
      return '💳';
    case 'investment':
      return '📈';
    case 'loan':
      return '🏠';
    default:
      return '💰';
  }
}

export function getBillStatus(
  nextDate: string,
  isPaid: boolean
): 'paid' | 'due' | 'overdue' | 'upcoming' {
  if (isPaid) return 'paid';

  const next = new Date(nextDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'due';
  return 'upcoming';
}

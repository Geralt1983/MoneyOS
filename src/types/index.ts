// Core data types for the Copilot clone

export interface Account {
  id: string;
  plaidAccountId: string;
  plaidItemId: string;
  name: string;
  officialName: string | null;
  type: 'depository' | 'credit' | 'investment' | 'loan' | 'other';
  subtype: string | null;
  mask: string | null;
  currentBalance: number | null;
  availableBalance: number | null;
  creditLimit: number | null;
  isoCurrencyCode: string | null;
  institutionId: string | null;
  institutionName: string | null;
  institutionLogo: string | null;
  institutionColor: string | null;
  lastSynced: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  plaidTransactionId: string;
  accountId: string;
  amount: number;
  isoCurrencyCode: string | null;
  date: string;
  authorizedDate: string | null;
  name: string;
  merchantName: string | null;
  merchantLogo: string | null;
  category: string | null;
  categoryId: string | null;
  pending: boolean;
  paymentChannel: 'online' | 'in store' | 'other';
  isReviewed: boolean;
  isRecurring: boolean;
  recurringId: string | null;
  notes: string | null;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  budget: number | null;
  isSystem: boolean;
  parentId: string | null;
  createdAt: string;
}

export interface RecurringTransaction {
  id: string;
  name: string;
  merchantName: string | null;
  merchantLogo: string | null;
  amount: number;
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'yearly';
  nextDate: string;
  categoryId: string | null;
  accountId: string | null;
  isActive: boolean;
  isPaid: boolean;
  lastPaidDate: string | null;
  createdAt: string;
}

export interface PlaidItem {
  id: string;
  plaidItemId: string;
  accessToken: string;
  institutionId: string | null;
  institutionName: string | null;
  institutionLogo: string | null;
  institutionColor: string | null;
  cursor: string | null;
  lastSynced: string | null;
  status: 'active' | 'error' | 'pending';
  errorCode: string | null;
  createdAt: string;
}

export interface Budget {
  categoryId: string;
  amount: number;
  month: string; // YYYY-MM format
}

export interface NetWorthSnapshot {
  id: string;
  date: string;
  assets: number;
  debts: number;
  netWorth: number;
}

// API Response types
export interface DashboardData {
  monthlySpending: {
    spent: number;
    budget: number;
    overBudget: number;
    chartData: { date: string; amount: number }[];
  };
  netWorth: {
    assets: number;
    debts: number;
    assetsChange: number;
    debtsChange: number;
    chartData: NetWorthSnapshot[];
  };
  topCategories: {
    categoryId: string;
    name: string;
    icon: string;
    spent: number;
  }[];
  transactionsToReview: Transaction[];
  upcomingBills: RecurringTransaction[];
}

export interface CategorySpending {
  category: Category;
  spent: number;
  budget: number;
  transactions: Transaction[];
}

// Plaid types
export interface PlaidLinkToken {
  linkToken: string;
  expiration: string;
}

export interface PlaidPublicTokenExchange {
  success: boolean;
  itemId: string;
}

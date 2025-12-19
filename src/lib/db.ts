import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type {
  Account,
  Transaction,
  Category,
  RecurringTransaction,
  PlaidItem,
  NetWorthSnapshot,
} from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');

interface Database {
  plaidItems: PlaidItem[];
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  recurringTransactions: RecurringTransaction[];
  netWorthSnapshots: NetWorthSnapshot[];
}

const defaultCategories: Omit<Category, 'id' | 'createdAt'>[] = [
  { name: 'Shops', icon: '🛍️', color: '#f472b6', budget: null, isSystem: true, parentId: null },
  { name: 'Restaurants', icon: '🍔', color: '#fb923c', budget: null, isSystem: true, parentId: null },
  { name: 'Groceries', icon: '🥬', color: '#a3e635', budget: null, isSystem: true, parentId: null },
  { name: 'Gas', icon: '⛽', color: '#f87171', budget: null, isSystem: true, parentId: null },
  { name: 'Car', icon: '🚗', color: '#f87171', budget: null, isSystem: true, parentId: null },
  { name: 'Utilities', icon: '📞', color: '#94a3b8', budget: null, isSystem: true, parentId: null },
  { name: 'Entertainment', icon: '🎬', color: '#c084fc', budget: null, isSystem: true, parentId: null },
  { name: 'Travel & Vacation', icon: '🏖️', color: '#38bdf8', budget: null, isSystem: true, parentId: null },
  { name: 'Home', icon: '🏠', color: '#fbbf24', budget: null, isSystem: true, parentId: null },
  { name: 'Medical', icon: '⚕️', color: '#f472b6', budget: null, isSystem: true, parentId: null },
  { name: 'Personal Care', icon: '💅', color: '#f472b6', budget: null, isSystem: true, parentId: null },
  { name: 'Education', icon: '📘', color: '#60a5fa', budget: null, isSystem: true, parentId: null },
  { name: 'Subscriptions', icon: '📺', color: '#a78bfa', budget: null, isSystem: true, parentId: null },
  { name: 'Transfer', icon: '🔄', color: '#6b7280', budget: null, isSystem: true, parentId: null },
  { name: 'Income', icon: '💰', color: '#22c55e', budget: null, isSystem: true, parentId: null },
  { name: 'Other', icon: '📦', color: '#6b7280', budget: null, isSystem: true, parentId: null },
];

async function ensureDataDir(): Promise<void> {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

async function getDbPath(): Promise<string> {
  await ensureDataDir();
  return path.join(DATA_DIR, 'db.json');
}

async function readDb(): Promise<Database> {
  const dbPath = await getDbPath();
  try {
    const data = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(data);
  } catch {
    // Initialize with default data
    const now = new Date().toISOString();
    const defaultDb: Database = {
      plaidItems: [],
      accounts: [],
      transactions: [],
      categories: defaultCategories.map((cat) => ({
        ...cat,
        id: uuidv4(),
        createdAt: now,
      })),
      recurringTransactions: [],
      netWorthSnapshots: [],
    };
    await writeDb(defaultDb);
    return defaultDb;
  }
}

async function writeDb(db: Database): Promise<void> {
  const dbPath = await getDbPath();
  await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
}

// Plaid Items
export async function createPlaidItem(item: Omit<PlaidItem, 'id' | 'createdAt'>): Promise<PlaidItem> {
  const db = await readDb();
  const newItem: PlaidItem = {
    ...item,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  db.plaidItems.push(newItem);
  await writeDb(db);
  return newItem;
}

export async function getPlaidItems(): Promise<PlaidItem[]> {
  const db = await readDb();
  return db.plaidItems;
}

export async function getPlaidItemById(id: string): Promise<PlaidItem | undefined> {
  const db = await readDb();
  return db.plaidItems.find((item) => item.id === id);
}

export async function getPlaidItemByPlaidId(plaidItemId: string): Promise<PlaidItem | undefined> {
  const db = await readDb();
  return db.plaidItems.find((item) => item.plaidItemId === plaidItemId);
}

export async function updatePlaidItem(id: string, updates: Partial<PlaidItem>): Promise<PlaidItem | undefined> {
  const db = await readDb();
  const index = db.plaidItems.findIndex((item) => item.id === id);
  if (index === -1) return undefined;
  db.plaidItems[index] = { ...db.plaidItems[index], ...updates };
  await writeDb(db);
  return db.plaidItems[index];
}

export async function deletePlaidItem(id: string): Promise<boolean> {
  const db = await readDb();
  const index = db.plaidItems.findIndex((item) => item.id === id);
  if (index === -1) return false;
  db.plaidItems.splice(index, 1);
  await writeDb(db);
  return true;
}

// Accounts
export async function createAccount(account: Omit<Account, 'id' | 'createdAt'>): Promise<Account> {
  const db = await readDb();
  const newAccount: Account = {
    ...account,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  db.accounts.push(newAccount);
  await writeDb(db);
  return newAccount;
}

export async function getAccounts(): Promise<Account[]> {
  const db = await readDb();
  return db.accounts;
}

export async function getAccountById(id: string): Promise<Account | undefined> {
  const db = await readDb();
  return db.accounts.find((acc) => acc.id === id);
}

export async function getAccountsByPlaidItemId(plaidItemId: string): Promise<Account[]> {
  const db = await readDb();
  return db.accounts.filter((acc) => acc.plaidItemId === plaidItemId);
}

export async function updateAccount(id: string, updates: Partial<Account>): Promise<Account | undefined> {
  const db = await readDb();
  const index = db.accounts.findIndex((acc) => acc.id === id);
  if (index === -1) return undefined;
  db.accounts[index] = { ...db.accounts[index], ...updates };
  await writeDb(db);
  return db.accounts[index];
}

export async function upsertAccountByPlaidId(
  plaidAccountId: string,
  account: Omit<Account, 'id' | 'createdAt'>
): Promise<Account> {
  const db = await readDb();
  const index = db.accounts.findIndex((acc) => acc.plaidAccountId === plaidAccountId);
  if (index !== -1) {
    db.accounts[index] = { ...db.accounts[index], ...account };
    await writeDb(db);
    return db.accounts[index];
  }
  return createAccount(account);
}

// Transactions
export async function createTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction> {
  const db = await readDb();
  const newTransaction: Transaction = {
    ...transaction,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  db.transactions.push(newTransaction);
  await writeDb(db);
  return newTransaction;
}

export async function getTransactions(options?: {
  startDate?: string;
  endDate?: string;
  accountId?: string;
  categoryId?: string;
  isReviewed?: boolean;
  limit?: number;
  offset?: number;
}): Promise<Transaction[]> {
  const db = await readDb();
  let transactions = [...db.transactions];

  if (options?.startDate) {
    transactions = transactions.filter((t) => t.date >= options.startDate!);
  }
  if (options?.endDate) {
    transactions = transactions.filter((t) => t.date <= options.endDate!);
  }
  if (options?.accountId) {
    transactions = transactions.filter((t) => t.accountId === options.accountId);
  }
  if (options?.categoryId) {
    transactions = transactions.filter((t) => t.categoryId === options.categoryId);
  }
  if (options?.isReviewed !== undefined) {
    transactions = transactions.filter((t) => t.isReviewed === options.isReviewed);
  }

  // Sort by date descending
  transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (options?.offset) {
    transactions = transactions.slice(options.offset);
  }
  if (options?.limit) {
    transactions = transactions.slice(0, options.limit);
  }

  return transactions;
}

export async function getTransactionById(id: string): Promise<Transaction | undefined> {
  const db = await readDb();
  return db.transactions.find((t) => t.id === id);
}

export async function updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | undefined> {
  const db = await readDb();
  const index = db.transactions.findIndex((t) => t.id === id);
  if (index === -1) return undefined;
  db.transactions[index] = { ...db.transactions[index], ...updates };
  await writeDb(db);
  return db.transactions[index];
}

export async function upsertTransactionByPlaidId(
  plaidTransactionId: string,
  transaction: Omit<Transaction, 'id' | 'createdAt'>
): Promise<Transaction> {
  const db = await readDb();
  const index = db.transactions.findIndex((t) => t.plaidTransactionId === plaidTransactionId);
  if (index !== -1) {
    db.transactions[index] = { ...db.transactions[index], ...transaction };
    await writeDb(db);
    return db.transactions[index];
  }
  return createTransaction(transaction);
}

export async function deleteTransactionByPlaidId(plaidTransactionId: string): Promise<boolean> {
  const db = await readDb();
  const index = db.transactions.findIndex((t) => t.plaidTransactionId === plaidTransactionId);
  if (index === -1) return false;
  db.transactions.splice(index, 1);
  await writeDb(db);
  return true;
}

export async function markTransactionsReviewed(ids: string[]): Promise<void> {
  const db = await readDb();
  for (const id of ids) {
    const index = db.transactions.findIndex((t) => t.id === id);
    if (index !== -1) {
      db.transactions[index].isReviewed = true;
    }
  }
  await writeDb(db);
}

// Categories
export async function getCategories(): Promise<Category[]> {
  const db = await readDb();
  return db.categories;
}

export async function getCategoryById(id: string): Promise<Category | undefined> {
  const db = await readDb();
  return db.categories.find((c) => c.id === id);
}

export async function createCategory(category: Omit<Category, 'id' | 'createdAt'>): Promise<Category> {
  const db = await readDb();
  const newCategory: Category = {
    ...category,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  db.categories.push(newCategory);
  await writeDb(db);
  return newCategory;
}

export async function updateCategory(id: string, updates: Partial<Category>): Promise<Category | undefined> {
  const db = await readDb();
  const index = db.categories.findIndex((c) => c.id === id);
  if (index === -1) return undefined;
  db.categories[index] = { ...db.categories[index], ...updates };
  await writeDb(db);
  return db.categories[index];
}

// Recurring Transactions
export async function getRecurringTransactions(): Promise<RecurringTransaction[]> {
  const db = await readDb();
  return db.recurringTransactions;
}

export async function createRecurringTransaction(
  recurring: Omit<RecurringTransaction, 'id' | 'createdAt'>
): Promise<RecurringTransaction> {
  const db = await readDb();
  const newRecurring: RecurringTransaction = {
    ...recurring,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  db.recurringTransactions.push(newRecurring);
  await writeDb(db);
  return newRecurring;
}

export async function updateRecurringTransaction(
  id: string,
  updates: Partial<RecurringTransaction>
): Promise<RecurringTransaction | undefined> {
  const db = await readDb();
  const index = db.recurringTransactions.findIndex((r) => r.id === id);
  if (index === -1) return undefined;
  db.recurringTransactions[index] = { ...db.recurringTransactions[index], ...updates };
  await writeDb(db);
  return db.recurringTransactions[index];
}

// Net Worth Snapshots
export async function createNetWorthSnapshot(
  snapshot: Omit<NetWorthSnapshot, 'id'>
): Promise<NetWorthSnapshot> {
  const db = await readDb();
  const newSnapshot: NetWorthSnapshot = {
    ...snapshot,
    id: uuidv4(),
  };
  db.netWorthSnapshots.push(newSnapshot);
  await writeDb(db);
  return newSnapshot;
}

export async function getNetWorthSnapshots(days: number = 365): Promise<NetWorthSnapshot[]> {
  const db = await readDb();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return db.netWorthSnapshots
    .filter((s) => new Date(s.date) >= cutoff)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

// Aggregation helpers
export async function getCategorySpending(month: string): Promise<{ categoryId: string; spent: number }[]> {
  const db = await readDb();
  const startDate = `${month}-01`;
  const endDate = `${month}-31`;

  const spending: Record<string, number> = {};

  for (const t of db.transactions) {
    if (t.date >= startDate && t.date <= endDate && t.amount > 0) {
      const catId = t.categoryId || 'uncategorized';
      spending[catId] = (spending[catId] || 0) + t.amount;
    }
  }

  return Object.entries(spending).map(([categoryId, spent]) => ({ categoryId, spent }));
}

export async function getMonthlySpending(month: string): Promise<number> {
  const spending = await getCategorySpending(month);
  return spending.reduce((sum, s) => sum + s.spent, 0);
}

export async function getTotalBudget(): Promise<number> {
  const db = await readDb();
  return db.categories.reduce((sum, c) => sum + (c.budget || 0), 0);
}

'use client';

import { useState } from 'react';
import { Plus, Search, Filter, Clock } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

// Demo transactions matching your screenshots
const demoTransactions = [
  { id: '1', date: '2024-12-17', name: 'Online Transfer - Pay...', merchantName: 'Online Transfer', amount: 2992.00, isCredit: false },
  { id: '2', date: '2024-12-17', name: 'Online Transfer - Pay...', merchantName: 'Online Transfer', amount: -2992.90, isCredit: true },
  { id: '3', date: '2024-12-17', name: 'Exxonmobil', merchantName: 'Exxonmobil', amount: 46.53, icon: '⛽' },
  { id: '4', date: '2024-12-17', name: 'Best Buy', merchantName: 'Best Buy', amount: 138.76, icon: '🎄' },
  { id: '5', date: '2024-12-16', name: 'Blaze Air, Inc 436...', merchantName: 'Blaze Air', amount: 31.99, icon: '☀️' },
  { id: '6', date: '2024-12-16', name: 'Amazon.com', merchantName: 'Amazon', amount: 21.34, icon: '🛒' },
  { id: '7', date: '2024-12-16', name: 'Disney Vacation C...', merchantName: 'Disney', amount: 207.14, icon: '🏰' },
  { id: '8', date: '2024-12-16', name: 'Capital One', merchantName: 'Capital One', amount: 210.00, icon: '💳' },
  { id: '9', date: '2024-12-16', name: 'Capital One', merchantName: 'Capital One', amount: 20.00, icon: '💳' },
  { id: '10', date: '2024-12-16', name: 'Paypal Purchase', merchantName: 'PayPal', amount: 13.90, icon: '🛒' },
  { id: '11', date: '2024-12-16', name: 'Walmart', merchantName: 'Walmart', amount: 16.99, icon: '🛒' },
  { id: '12', date: '2024-12-16', name: 'Walmart', merchantName: 'Walmart', amount: 4.34, icon: '🛒', hasIndicator: true },
  { id: '13', date: '2024-12-16', name: 'Amazon', merchantName: 'Amazon', amount: 64.00, icon: '🛒', hasIndicator: true },
  { id: '14', date: '2024-12-16', name: 'L Date Linda Vista...', merchantName: 'L Date', amount: 54.83, icon: '😊' },
  { id: '15', date: '2024-12-16', name: 'Sheetz', merchantName: 'Sheetz', amount: 51.98, icon: '⛽' },
  { id: '16', date: '2024-12-16', name: 'L Date Claude Ai', merchantName: 'Claude AI', amount: 20.00, icon: '💜' },
  { id: '17', date: '2024-12-16', name: 'Amazon', merchantName: 'Amazon', amount: 32.01, icon: '🛒', hasIndicator: true },
  { id: '18', date: '2024-12-16', name: 'Youtube Premi...', merchantName: 'Youtube', amount: 19.74, icon: '🛒' },
  { id: '19', date: '2024-12-16', name: 'Sheetz', merchantName: 'Sheetz', amount: 16.55, icon: '😊' },
  { id: '20', date: '2024-12-16', name: 'L Date', merchantName: 'L Date', amount: 15.00, icon: '💜' },
  { id: '21', date: '2024-12-16', name: 'L Date', merchantName: 'L Date', amount: 5.00, icon: '💜' },
  { id: '22', date: '2024-12-16', name: 'Amazon', merchantName: 'Amazon', amount: 12.17, icon: '🛒', hasIndicator: true },
  { id: '23', date: '2024-12-16', name: 'Walmart', merchantName: 'Walmart', amount: 87.92, icon: '🥬' },
  { id: '24', date: '2024-12-16', name: 'L Time Date R We...', merchantName: 'L Time Date', amount: 16.00, icon: '⛽', hasIndicator: true },
  { id: '25', date: '2024-12-16', name: 'Cvs', merchantName: 'CVS', amount: 58.47, icon: '🏷️' },
  { id: '26', date: '2024-12-15', name: 'Peacock', merchantName: 'Peacock', amount: 11.73, icon: '▶️', badge: '1' },
  { id: '27', date: '2024-12-15', name: 'Walmart', merchantName: 'Walmart', amount: 50.37, icon: '🛒', hasIndicator: true },
  { id: '28', date: '2024-12-15', name: 'Synchrony Credit ...', merchantName: 'Synchrony', amount: 100.00, icon: '🏦' },
  { id: '29', date: '2024-12-15', name: 'Walmart', merchantName: 'Walmart', amount: 12.56, icon: '🛒', hasIndicator: true },
  { id: '30', date: '2024-12-15', name: 'L Date Thomas Ki...', merchantName: 'L Date', amount: 215.99, icon: '🎄' },
];

export default function TransactionsPage() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const groupedByDate = demoTransactions.reduce((acc, txn) => {
    if (!acc[txn.date]) acc[txn.date] = [];
    acc[txn.date].push(txn);
    return acc;
  }, {} as Record<string, typeof demoTransactions>);

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selected);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelected(newSelected);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <input type="checkbox" className="mr-2" />
            Transactions
          </h1>
          <button className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
            <Plus size={20} className="text-[var(--text-muted)]" />
          </button>
          <button className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
            <Clock size={20} className="text-[var(--text-muted)]" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
            <Search size={20} className="text-[var(--text-muted)]" />
          </button>
          <button className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
            <Filter size={20} className="text-[var(--text-muted)]" />
          </button>
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-6">
        {Object.entries(groupedByDate).map(([date, transactions]) => (
          <div key={date}>
            <div className="text-[var(--text-muted)] text-sm mb-3">
              {date === '2024-12-17' ? 'Yesterday' : formatDate(date)}
            </div>
            <ul className="space-y-1">
              {transactions.map((txn) => (
                <li
                  key={txn.id}
                  className="flex items-center gap-3 py-3 px-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selected.has(txn.id)}
                    onChange={() => toggleSelect(txn.id)}
                  />
                  <div className="w-8 h-8 rounded-lg bg-[var(--bg-card)] flex items-center justify-center text-base relative">
                    {txn.icon || '💳'}
                    {txn.badge && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--accent-orange)] text-white text-xs rounded-full flex items-center justify-center">
                        {txn.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">{txn.name}</div>
                  </div>
                  <div className={`text-sm font-medium ${txn.isCredit ? 'text-[var(--accent-green)]' : ''}`}>
                    {txn.isCredit ? '' : ''}{formatCurrency(Math.abs(txn.amount))}
                  </div>
                  {txn.hasIndicator && (
                    <span className="w-2 h-2 rounded-full bg-[var(--accent-blue)]" />
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

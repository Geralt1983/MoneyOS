'use client';

import { useState } from 'react';
import { formatCurrency, formatDate, groupTransactionsByDate } from '@/lib/utils';
import type { Transaction } from '@/types';

interface TransactionsToReviewProps {
  transactions: Transaction[];
  total: number;
  onMarkReviewed?: (ids: string[]) => void;
}

export default function TransactionsToReview({
  transactions,
  total,
  onMarkReviewed,
}: TransactionsToReviewProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const perPage = 10;

  const grouped = groupTransactionsByDate(transactions);

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selected);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelected(newSelected);
  };

  const handleMarkReviewed = () => {
    if (onMarkReviewed && selected.size > 0) {
      onMarkReviewed(Array.from(selected));
      setSelected(new Set());
    }
  };

  return (
    <div className="card">
      <h3 className="text-[var(--text-muted)] text-sm mb-4">Transactions to review</h3>

      <div className="space-y-4">
        {Array.from(grouped.entries()).map(([date, txns]) => (
          <div key={date}>
            <div className="text-[var(--text-muted)] text-xs mb-2">{formatDate(date)}</div>
            <ul className="space-y-2">
              {txns.map((txn) => (
                <li
                  key={txn.id}
                  className="flex items-center gap-3 py-2 hover:bg-[var(--bg-hover)] rounded-lg px-2 -mx-2 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selected.has(txn.id)}
                    onChange={() => toggleSelect(txn.id)}
                  />
                  <div className="merchant-logo">
                    {txn.merchantLogo ? (
                      <img src={txn.merchantLogo} alt="" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      getMerchantIcon(txn.merchantName || txn.name)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">{txn.merchantName || txn.name}</div>
                  </div>
                  <div className={`text-sm font-medium ${txn.amount < 0 ? 'text-[var(--accent-green)]' : ''}`}>
                    {txn.amount < 0 ? '+' : ''}{formatCurrency(Math.abs(txn.amount))}
                  </div>
                  {!txn.isReviewed && (
                    <span className="w-2 h-2 rounded-full bg-[var(--accent-blue)]" />
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--border-color)]">
        <span className="text-[var(--text-muted)] text-sm">
          {page * perPage - perPage + 1} - {Math.min(page * perPage, total)} of {total}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1 text-[var(--text-muted)] disabled:opacity-50"
          >
            ‹
          </button>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page * perPage >= total}
            className="p-1 text-[var(--text-muted)] disabled:opacity-50"
          >
            ›
          </button>
        </div>
      </div>

      {selected.size > 0 && (
        <button
          onClick={handleMarkReviewed}
          className="w-full mt-4 py-2 text-sm text-[var(--accent-blue)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
        >
          ✓ Mark {selected.size} as reviewed
        </button>
      )}
    </div>
  );
}

function getMerchantIcon(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('walmart')) return '🛒';
  if (lower.includes('amazon')) return '📦';
  if (lower.includes('target')) return '🎯';
  if (lower.includes('youtube')) return '▶️';
  if (lower.includes('netflix')) return '🎬';
  if (lower.includes('spotify')) return '🎵';
  if (lower.includes('uber') || lower.includes('lyft')) return '🚗';
  if (lower.includes('doordash') || lower.includes('grubhub')) return '🍔';
  if (lower.includes('starbucks')) return '☕';
  if (lower.includes('gas') || lower.includes('exxon') || lower.includes('shell')) return '⛽';
  if (lower.includes('transfer')) return '🔄';
  return '💳';
}

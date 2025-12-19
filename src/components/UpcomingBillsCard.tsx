'use client';

import { formatCurrency, formatShortDate, getBillStatus } from '@/lib/utils';
import type { RecurringTransaction } from '@/types';
import { Check } from 'lucide-react';

interface UpcomingBillsCardProps {
  bills: RecurringTransaction[];
}

export default function UpcomingBillsCard({ bills }: UpcomingBillsCardProps) {
  return (
    <div className="card">
      <h3 className="text-[var(--text-muted)] text-sm mb-4">Next two weeks</h3>

      <ul className="space-y-2">
        {bills.map((bill) => {
          const status = getBillStatus(bill.nextDate, bill.isPaid);
          return (
            <li
              key={bill.id}
              className="flex items-center gap-3 py-2"
            >
              <StatusBadge status={status} date={bill.nextDate} />
              <div className="merchant-logo">
                {bill.merchantLogo ? (
                  <img src={bill.merchantLogo} alt="" className="w-full h-full object-cover rounded-lg" />
                ) : (
                  getBillIcon(bill.name)
                )}
              </div>
              <span className="flex-1 text-sm truncate">{bill.name}</span>
              <span className={`text-sm font-medium ${status === 'paid' ? 'text-[var(--text-muted)]' : ''}`}>
                {formatCurrency(bill.amount)}
              </span>
              {status === 'paid' && (
                <Check size={16} className="text-[var(--accent-green)]" />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StatusBadge({ status, date }: { status: string; date: string }) {
  const getStatusStyle = () => {
    switch (status) {
      case 'paid':
        return 'text-[var(--accent-green)]';
      case 'overdue':
        return 'text-[var(--accent-red)]';
      case 'due':
        return 'text-[var(--accent-orange)]';
      default:
        return 'text-[var(--text-muted)]';
    }
  };

  const getText = () => {
    switch (status) {
      case 'paid':
        return formatShortDate(date);
      case 'overdue':
        return 'Overdue';
      case 'due':
        return 'Today';
      default:
        return formatShortDate(date);
    }
  };

  return (
    <span className={`text-xs w-16 ${getStatusStyle()}`}>
      {getText()}
    </span>
  );
}

function getBillIcon(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('netflix') || lower.includes('hulu') || lower.includes('disney')) return '📺';
  if (lower.includes('spotify') || lower.includes('apple music')) return '🎵';
  if (lower.includes('youtube')) return '▶️';
  if (lower.includes('verizon') || lower.includes('at&t') || lower.includes('t-mobile')) return '📱';
  if (lower.includes('spectrum') || lower.includes('comcast') || lower.includes('internet')) return '🌐';
  if (lower.includes('electric') || lower.includes('power')) return '⚡';
  if (lower.includes('water')) return '💧';
  if (lower.includes('gas')) return '🔥';
  if (lower.includes('insurance') || lower.includes('geico')) return '🛡️';
  if (lower.includes('gym') || lower.includes('fitness')) return '💪';
  if (lower.includes('mortgage') || lower.includes('rent')) return '🏠';
  if (lower.includes('loan') || lower.includes('education')) return '🎓';
  return '📋';
}

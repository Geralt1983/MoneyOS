'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';

const timeRanges = ['1W', '1M', '3M', 'YTD', '1Y', 'ALL'];

export default function InvestmentsPage() {
  const [selectedRange, setSelectedRange] = useState('1W');

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <span className="text-[var(--text-muted)]">📈</span> Investments
        </h1>
      </div>

      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[var(--text-muted)]">Live balance estimate</span>
          <button className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
            <Settings size={18} className="text-[var(--text-muted)]" />
          </button>
        </div>

        <div className="text-center py-12">
          <div className="text-2xl font-semibold mb-2">no data</div>
          <div className="text-[var(--text-muted)]">for this date</div>
        </div>

        <div className="h-24 flex items-center justify-center border-t border-[var(--border-color)] border-b py-4">
          <div className="flex items-center gap-1">
            {Array.from({ length: 40 }).map((_, i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] opacity-30"
              />
            ))}
            <div className="w-2 h-2 rounded-full bg-[var(--accent-blue)] ml-1" />
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          {timeRanges.map((range) => (
            <button
              key={range}
              onClick={() => setSelectedRange(range)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                selectedRange === range
                  ? 'bg-[var(--bg-hover)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <button className="flex items-center justify-between w-full py-3 text-left">
          <div className="flex items-center gap-2">
            <span>▼</span>
            <span className="font-medium">Accounts</span>
          </div>
          <span className="text-[var(--text-muted)] text-sm">1W BALANCE CHANGE</span>
        </button>

        <button className="flex items-center justify-between w-full py-3 text-left">
          <div className="flex items-center gap-2">
            <span>▼</span>
            <span className="font-medium">Allocation</span>
          </div>
          <span className="text-[var(--text-muted)] text-sm">BY PERCENTAGE</span>
        </button>

        <button className="flex items-center justify-between w-full py-3 text-left">
          <div className="flex items-center gap-2">
            <span>▼</span>
            <span className="font-medium">Holdings</span>
          </div>
          <span className="text-[var(--text-muted)] text-sm">LAST PRICE</span>
        </button>
      </div>
    </div>
  );
}

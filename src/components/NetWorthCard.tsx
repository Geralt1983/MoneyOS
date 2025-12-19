'use client';

import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency, formatCompactCurrency } from '@/lib/utils';

interface NetWorthCardProps {
  assets: number;
  debts: number;
  assetsChange: number;
  debtsChange: number;
  chartData: { date: string; assets: number; debts: number }[];
}

const timeRanges = ['1W', '1M', '3M', 'YTD', '1Y', 'ALL'] as const;

export default function NetWorthCard({
  assets,
  debts,
  assetsChange,
  debtsChange,
  chartData,
}: NetWorthCardProps) {
  const [selectedRange, setSelectedRange] = useState<typeof timeRanges[number]>('1W');

  return (
    <div className="card">
      <h3 className="text-[var(--text-muted)] text-sm mb-4">Net worth</h3>

      <div className="flex justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-cyan)]" />
            <span className="text-[var(--text-muted)] text-sm">Assets</span>
          </div>
          <div className="text-2xl font-semibold">{formatCurrency(assets)}</div>
          <div className={`badge ${assetsChange < 0 ? 'badge-red' : 'badge-green'} mt-1`}>
            {assetsChange < 0 ? '↘' : '↗'} {Math.abs(assetsChange).toFixed(2)}%
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-center justify-end gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-orange)]" />
            <span className="text-[var(--text-muted)] text-sm">Debts</span>
          </div>
          <div className="text-2xl font-semibold">{formatCurrency(debts)}</div>
          <div className={`badge ${debtsChange > 0 ? 'badge-red' : 'badge-green'} mt-1`}>
            {debtsChange > 0 ? '↗' : '↘'} {Math.abs(debtsChange) > 999 ? '999+' : Math.abs(debtsChange).toFixed(0)}%
          </div>
        </div>
      </div>

      <div className="h-32">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="date" hide />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
              }}
              formatter={(value, name) => [
                formatCurrency(Number(value) || 0),
                name === 'assets' ? 'Assets' : 'Debts',
              ]}
            />
            <Line
              type="monotone"
              dataKey="assets"
              stroke="var(--accent-cyan)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="debts"
              stroke="var(--accent-orange)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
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
  );
}

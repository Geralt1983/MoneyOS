'use client';

import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface MonthlySpendingCardProps {
  spent: number;
  budget: number;
  overBudget: number;
  chartData: { date: string; amount: number }[];
}

export default function MonthlySpendingCard({
  spent,
  budget,
  overBudget,
  chartData,
}: MonthlySpendingCardProps) {
  const isOverBudget = overBudget > 0;

  return (
    <div className="card">
      <h3 className="text-[var(--text-muted)] text-sm mb-4">Monthly spending</h3>
      
      <div className="mb-4">
        <div className="text-2xl font-semibold">
          {formatCurrency(overBudget)} <span className="text-[var(--text-muted)] text-lg font-normal">over</span>
        </div>
        <div className="text-[var(--text-muted)] text-sm">
          {formatCurrency(budget)} budgeted
        </div>
      </div>

      <div className="h-32 relative">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="date" hide />
            <YAxis hide domain={[0, 'auto']} />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
              }}
              formatter={(value) => value !== undefined ? [formatCurrency(Number(value)), 'Spent'] : ['', '']}
              labelFormatter={() => ''}
            />
            {/* Budget line */}
            <Line
              type="monotone"
              dataKey={() => budget}
              stroke="var(--accent-cyan)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
            {/* Spending line */}
            <Line
              type="monotone"
              dataKey="amount"
              stroke={isOverBudget ? 'var(--accent-red)' : 'var(--accent-green)'}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
        
        {/* Over budget marker */}
        {isOverBudget && (
          <div 
            className="absolute right-0 top-1/4 bg-[var(--accent-red)] text-white text-xs px-2 py-1 rounded-full"
            style={{ transform: 'translateY(-50%)' }}
          >
            ${overBudget.toLocaleString()} over
          </div>
        )}
      </div>
    </div>
  );
}

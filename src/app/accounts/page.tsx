'use client';

import { useState } from 'react';
import { Plus, Grid } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import PlaidLink from '@/components/PlaidLink';

const demoAccounts = {
  creditCards: [
    { id: '1', name: 'Platinum ...', institution: 'American Express', balance: 5706.69, change: 0.00, lastSync: '6 hours ago', logo: 'AMEX' },
    { id: '2', name: 'Additional...', institution: 'American Express', balance: 76.39, change: 0.00, lastSync: '6 hours ago', logo: 'AMEX' },
  ],
  depository: [
    { id: '3', name: 'Checking ...', institution: 'Bank', balance: 2559.25, change: -41.25, lastSync: '22 hours ago' },
    { id: '4', name: 'Money Ma...', institution: 'Bank', balance: 1668.18, change: -27.93, lastSync: '22 hours ago' },
  ],
};

const netWorthData = {
  assets: 4595,
  debts: 583753,
  assetsChange: -42.82,
  debtsChange: 999,
  chartData: [
    { date: '12/11', assets: 8000, debts: 575000 },
    { date: '12/12', assets: 7500, debts: 577000 },
    { date: '12/13', assets: 6000, debts: 579000 },
    { date: '12/14', assets: 5500, debts: 581000 },
    { date: '12/15', assets: 5000, debts: 582000 },
    { date: '12/16', assets: 4800, debts: 583000 },
    { date: '12/17', assets: 4595, debts: 583753 },
  ],
};

export default function AccountsPage() {
  const [selectedRange, setSelectedRange] = useState('1W');
  const timeRanges = ['1W', '1M', '3M', 'YTD', '1Y', 'ALL'];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <span className="text-[var(--text-muted)]">🏦</span> Accounts
        </h1>
        <div className="flex items-center gap-2">
          <PlaidLink onSuccess={() => window.location.reload()} />
          <button className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
            <Grid size={20} className="text-[var(--text-muted)]" />
          </button>
        </div>
      </div>

      {/* Net Worth Card */}
      <div className="card mb-6">
        <div className="flex justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-cyan)]" />
              <span className="text-[var(--text-muted)] text-sm">Assets</span>
            </div>
            <div className="text-3xl font-semibold">{formatCurrency(netWorthData.assets)}</div>
            <div className="badge badge-red mt-1">
              ↘ {Math.abs(netWorthData.assetsChange).toFixed(2)}%
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-orange)]" />
              <span className="text-[var(--text-muted)] text-sm">Debts</span>
            </div>
            <div className="text-3xl font-semibold">{formatCurrency(netWorthData.debts)}</div>
            <div className="badge badge-red mt-1">
              ↗ 999%
            </div>
          </div>
        </div>

        <div className="h-40 mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={netWorthData.chartData}>
              <XAxis dataKey="date" hide />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                }}
              />
              <Line type="monotone" dataKey="assets" stroke="var(--accent-cyan)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="debts" stroke="var(--accent-orange)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="flex gap-2">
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

      {/* Credit Cards */}
      <div className="mb-6">
        <button className="flex items-center gap-2 text-[var(--text-secondary)] mb-3">
          <span>▼</span>
          <span className="font-medium">Credit cards</span>
        </button>
        <div className="space-y-2">
          {demoAccounts.creditCards.map((account) => (
            <div
              key={account.id}
              className="card flex items-center gap-4 hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-[#006FCF] flex items-center justify-center text-white text-xs font-bold">
                AM<br/>EX
              </div>
              <div className="flex-1">
                <div className="font-medium">{account.name}</div>
                <div className="text-[var(--text-muted)] text-sm">{account.lastSync}</div>
              </div>
              <div className="badge badge-green">
                • {account.change.toFixed(2)}%
              </div>
              <div className="text-lg font-semibold">
                {formatCurrency(account.balance)}
              </div>
            </div>
          ))}
          <div className="text-right text-[var(--text-muted)] text-sm py-2">
            <span className="badge badge-red mr-2">• ∞%</span>
            {formatCurrency(5783.08)}
          </div>
        </div>
      </div>

      {/* Depository */}
      <div>
        <button className="flex items-center gap-2 text-[var(--text-secondary)] mb-3">
          <span>▼</span>
          <span className="font-medium">Depository</span>
        </button>
        <div className="space-y-2">
          {demoAccounts.depository.map((account) => (
            <div
              key={account.id}
              className="card flex items-center gap-4 hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-[var(--bg-hover)] flex items-center justify-center">
                🏦
              </div>
              <div className="flex-1">
                <div className="font-medium">{account.name}</div>
                <div className="text-[var(--text-muted)] text-sm">{account.lastSync}</div>
              </div>
              <div className={`badge ${account.change < 0 ? 'badge-red' : 'badge-green'}`}>
                ↘ {Math.abs(account.change).toFixed(2)}%
              </div>
              <div className="text-lg font-semibold">
                {formatCurrency(account.balance)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

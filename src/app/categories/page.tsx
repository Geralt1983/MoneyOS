'use client';

import { useState } from 'react';
import { Plus, Grid } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/utils';

const demoCategories = [
  { id: '1', name: 'Shops', icon: '🛍️', spent: 3458, budget: 2089, color: '#f472b6' },
  { id: '2', name: 'Restaurants', icon: '🍔', spent: 2152, budget: 1618, color: '#fb923c' },
  { id: '3', name: 'Christmas', icon: '🎄', spent: 1560, budget: 139, color: '#22c55e' },
  { id: '4', name: 'Car', icon: '🚗', spent: 732, budget: 348, color: '#f87171' },
  { id: '5', name: 'Utilities', icon: '📞', spent: 661, budget: 508, color: '#94a3b8' },
  { id: '6', name: 'Student Loan', icon: '🏛️', spent: 574, budget: 328, color: '#60a5fa' },
  { id: '7', name: 'Home', icon: '🏠', spent: 539, budget: 265, color: '#fbbf24' },
  { id: '8', name: 'Education', icon: '📘', spent: 377, budget: 304, color: '#3b82f6' },
  { id: '9', name: 'Travel & Vacation', icon: '🏖️', spent: 319, budget: 365, color: '#f97316' },
  { id: '10', name: 'Groceries', icon: '🥬', spent: 275, budget: 1500, color: '#a3e635' },
  { id: '11', name: 'Therapy', icon: '🩺', spent: 275, budget: 130, color: '#c084fc' },
  { id: '12', name: 'Personal Care', icon: '💅', spent: 237, budget: 132, color: '#f472b6' },
  { id: '13', name: 'Corin Work', icon: '🔧', spent: 230, budget: 210, color: '#22d3ee' },
  { id: '14', name: 'Medical', icon: '⚕️', spent: 197, budget: 86, color: '#ec4899' },
  { id: '15', name: 'Orthodontist', icon: '🦷', spent: 187, budget: 187, color: '#a78bfa' },
  { id: '16', name: 'Business expense', icon: '💼', spent: 166, budget: 7, color: '#10b981' },
  { id: '17', name: 'Entertainment', icon: '🎬', spent: 165, budget: 134, color: '#f43f5e' },
];

const totalSpent = 12953;
const totalBudget = 11389;

export default function CategoriesPage() {
  const pieData = demoCategories.slice(0, 8).map((cat) => ({
    name: cat.name,
    value: cat.spent,
    color: cat.color,
  }));

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <span className="text-[var(--text-muted)]">🏷️</span> Categories
        </h1>
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary">
            <Plus size={18} />
          </button>
          <button className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
            <Grid size={20} className="text-[var(--text-muted)]" />
          </button>
        </div>
      </div>

      {/* Summary Card */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-3xl font-semibold text-[var(--accent-red)]">
              {formatCurrency(totalSpent)}
            </div>
            <div className="text-[var(--text-muted)]">spent in Dec</div>
          </div>
          
          <div className="w-32 h-32 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div>
            <div className="text-3xl font-semibold">
              {formatCurrency(totalBudget)}
            </div>
            <div className="text-[var(--text-muted)]">total budget</div>
          </div>
        </div>
      </div>

      {/* Categories List */}
      <div>
        <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm mb-3">
          <span>▼</span>
          <span>Regular categories</span>
          <span className="flex-1" />
          <span className="w-20 text-right">SPENT</span>
          <span className="w-20 text-right">BUDGET</span>
        </div>

        <ul className="space-y-1">
          {demoCategories.map((cat) => {
            const isOverBudget = cat.spent > cat.budget;
            return (
              <li
                key={cat.id}
                className="flex items-center gap-3 py-3 px-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors cursor-pointer"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: isOverBudget ? 'var(--accent-red)' : cat.color }}
                />
                <span className="text-xl">{cat.icon}</span>
                <span className="flex-1 text-sm">{cat.name}</span>
                <span className={`w-20 text-right text-sm font-medium ${isOverBudget ? 'text-[var(--accent-red)]' : ''}`}>
                  {formatCurrency(cat.spent)}
                </span>
                <span className="w-20 text-right text-sm text-[var(--text-muted)]">
                  {formatCurrency(cat.budget)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import CashFlowForecastChart from '@/components/CashFlowForecastChart';
import SafeToSpendGauge from '@/components/SafeToSpendGauge';
import CategoryForecastCard from '@/components/CategoryForecastCard';
import NetWorthForecastChart from '@/components/NetWorthForecastChart';

// Demo data for forecasting
const demoCashFlowData = generateDemoCashFlow();
const demoNetWorthData = generateDemoNetWorth();
const demoCategoryForecasts = [
  { categoryId: '1', categoryName: 'Shops', icon: '🛍️', color: '#f472b6', currentSpend: 2458, projectedSpend: 3458, budget: 2089, trend: 'up' as const, trendPercent: 12, confidence: 0.85 },
  { categoryId: '2', categoryName: 'Restaurants', icon: '🍔', color: '#fb923c', currentSpend: 1652, projectedSpend: 2152, budget: 1618, trend: 'up' as const, trendPercent: 8, confidence: 0.78 },
  { categoryId: '3', categoryName: 'Christmas', icon: '🎄', color: '#22c55e', currentSpend: 1560, projectedSpend: 1800, budget: 139, trend: 'up' as const, trendPercent: 45, confidence: 0.6 },
  { categoryId: '4', categoryName: 'Groceries', icon: '🥬', color: '#a3e635', currentSpend: 175, projectedSpend: 275, budget: 1500, trend: 'down' as const, trendPercent: -15, confidence: 0.9 },
  { categoryId: '5', categoryName: 'Car', icon: '🚗', color: '#f87171', currentSpend: 532, projectedSpend: 732, budget: 348, trend: 'stable' as const, trendPercent: 2, confidence: 0.82 },
  { categoryId: '6', categoryName: 'Utilities', icon: '📞', color: '#94a3b8', currentSpend: 461, projectedSpend: 661, budget: 508, trend: 'up' as const, trendPercent: 5, confidence: 0.95 },
];

const demoSafeToSpend = {
  amount: 847,
  trend: 'decreasing' as const,
  daysUntilNextIncome: 12,
  projectedEndOfMonth: 234,
  riskLevel: 'caution' as const,
};

function generateDemoCashFlow() {
  const data = [];
  const today = new Date();
  let balance = 4595;
  
  // Historical (past 14 days)
  for (let i = -14; i < 0; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    balance += (Math.random() - 0.6) * 200; // Slight downward trend
    data.push({
      date: date.toISOString().split('T')[0],
      value: balance,
      low: balance,
      high: balance,
      isProjected: false,
    });
  }
  
  // Current
  data.push({
    date: today.toISOString().split('T')[0],
    value: 4595,
    low: 4595,
    high: 4595,
    isProjected: false,
  });
  
  // Projected (next 30 days)
  balance = 4595;
  const annotations: string[] = [];
  for (let i = 1; i <= 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    
    // Add some recurring bills
    const dayAnnotations: string[] = [];
    if (i === 3) { dayAnnotations.push('Verizon $162'); balance -= 162; }
    if (i === 5) { dayAnnotations.push('Mohela $246'); balance -= 246; }
    if (i === 8) { dayAnnotations.push('Geico $292'); balance -= 292; }
    if (i === 15) { dayAnnotations.push('Rent $1,400'); balance -= 1400; }
    
    // Daily spending trend
    balance -= Math.random() * 80 + 20;
    
    const uncertainty = i * 15;
    data.push({
      date: date.toISOString().split('T')[0],
      value: balance,
      low: balance - uncertainty,
      high: balance + uncertainty * 0.5,
      isProjected: true,
      annotations: dayAnnotations.length > 0 ? dayAnnotations : undefined,
    });
  }
  
  return data;
}

function generateDemoNetWorth() {
  const data = [];
  const today = new Date();
  
  // Historical (past 6 months)
  let netWorth = -570000;
  for (let i = -6; i <= 0; i++) {
    const date = new Date(today);
    date.setMonth(date.getMonth() + i);
    netWorth += Math.random() * 2000 - 500; // Slow improvement
    data.push({
      date: date.toISOString().split('T')[0],
      value: netWorth,
      low: netWorth,
      high: netWorth,
      isProjected: false,
    });
  }
  
  // Projected (next 12 months)
  for (let i = 1; i <= 12; i++) {
    const date = new Date(today);
    date.setMonth(date.getMonth() + i);
    netWorth += 800 + Math.random() * 400; // Gradual improvement
    const uncertainty = i * 500;
    data.push({
      date: date.toISOString().split('T')[0],
      value: netWorth,
      low: netWorth - uncertainty,
      high: netWorth + uncertainty,
      isProjected: true,
    });
  }
  
  return data;
}

export default function ForecastPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <span className="text-[var(--text-muted)]">🔮</span> Forecast
        </h1>
        <div className="text-sm text-[var(--text-muted)]">
          Projections based on your spending patterns
        </div>
      </div>

      {/* Safe to Spend - Hero metric */}
      <SafeToSpendGauge {...demoSafeToSpend} />

      {/* Cash Flow Forecast */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-[var(--text-muted)] text-sm">Cash Flow Forecast</h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Projected balance based on recurring bills and spending trends
            </p>
          </div>
        </div>
        <CashFlowForecastChart
          data={demoCashFlowData}
          height={280}
          showConfidenceBands={true}
          annotations={[
            { date: demoCashFlowData[17]?.date || '', label: 'Verizon', color: 'var(--accent-orange)' },
            { date: demoCashFlowData[29]?.date || '', label: 'Rent', color: 'var(--accent-red)' },
          ]}
        />
      </div>

      {/* Category Forecasts */}
      <CategoryForecastCard categories={demoCategoryForecasts} />

      {/* Net Worth Projection */}
      <NetWorthForecastChart data={demoNetWorthData} height={300} />

      {/* Insights / Nudges */}
      <div className="card">
        <h3 className="text-[var(--text-muted)] text-sm mb-4">💡 Insights</h3>
        <div className="space-y-3">
          <InsightCard
            type="warning"
            title="Christmas spending is 11x over budget"
            description="You've spent $1,560 against a $139 budget. Consider adjusting your budget or reducing spending."
          />
          <InsightCard
            type="info"
            title="Groceries trending down 15%"
            description="You're spending less on groceries compared to your 3-month average. Nice work!"
          />
          <InsightCard
            type="alert"
            title="Large bill coming up"
            description="Rent of $1,400 is due in 15 days. Make sure you have enough in your checking account."
          />
        </div>
      </div>
    </div>
  );
}

function InsightCard({
  type,
  title,
  description,
}: {
  type: 'warning' | 'info' | 'alert';
  title: string;
  description: string;
}) {
  const styles = {
    warning: {
      bg: 'rgba(249, 115, 22, 0.1)',
      border: 'var(--accent-orange)',
      icon: '⚠️',
    },
    info: {
      bg: 'rgba(34, 197, 94, 0.1)',
      border: 'var(--accent-green)',
      icon: '✓',
    },
    alert: {
      bg: 'rgba(239, 68, 68, 0.1)',
      border: 'var(--accent-red)',
      icon: '!',
    },
  };

  const style = styles[type];

  return (
    <div
      className="p-3 rounded-lg border-l-4"
      style={{ background: style.bg, borderLeftColor: style.border }}
    >
      <div className="flex items-start gap-3">
        <span className="text-lg">{style.icon}</span>
        <div>
          <div className="font-medium text-sm">{title}</div>
          <div className="text-xs text-[var(--text-muted)] mt-1">{description}</div>
        </div>
      </div>
    </div>
  );
}

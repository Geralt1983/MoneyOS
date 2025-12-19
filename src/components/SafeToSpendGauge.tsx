'use client';

import { useMemo } from 'react';
import { formatCurrency } from '@/lib/utils';

interface SafeToSpendGaugeProps {
  amount: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  daysUntilNextIncome: number;
  riskLevel: 'safe' | 'caution' | 'danger';
  projectedEndOfMonth: number;
}

export default function SafeToSpendGauge({
  amount,
  trend,
  daysUntilNextIncome,
  riskLevel,
  projectedEndOfMonth,
}: SafeToSpendGaugeProps) {
  const { color, bgColor, ringColor, message } = useMemo(() => {
    switch (riskLevel) {
      case 'safe':
        return {
          color: 'var(--accent-green)',
          bgColor: 'rgba(34, 197, 94, 0.1)',
          ringColor: 'rgba(34, 197, 94, 0.3)',
          message: "You're on track",
        };
      case 'caution':
        return {
          color: 'var(--accent-orange)',
          bgColor: 'rgba(249, 115, 22, 0.1)',
          ringColor: 'rgba(249, 115, 22, 0.3)',
          message: 'Spend carefully',
        };
      case 'danger':
        return {
          color: 'var(--accent-red)',
          bgColor: 'rgba(239, 68, 68, 0.1)',
          ringColor: 'rgba(239, 68, 68, 0.3)',
          message: 'Budget exceeded',
        };
    }
  }, [riskLevel]);

  const trendIcon = trend === 'increasing' ? '↗' : trend === 'decreasing' ? '↘' : '→';
  const trendColor =
    trend === 'increasing'
      ? 'var(--accent-green)'
      : trend === 'decreasing'
      ? 'var(--accent-red)'
      : 'var(--text-muted)';

  // Calculate gauge percentage (0-100)
  const gaugePercent = Math.min(100, Math.max(0, (amount / 5000) * 100));

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-[var(--text-muted)] text-sm">Safe to Spend</h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">{message}</p>
        </div>
        <div
          className="px-2 py-1 rounded-full text-xs font-medium"
          style={{ background: bgColor, color }}
        >
          {riskLevel.toUpperCase()}
        </div>
      </div>

      {/* Gauge visualization */}
      <div className="relative flex items-center justify-center py-6">
        {/* Background ring */}
        <svg className="w-48 h-24" viewBox="0 0 200 100">
          {/* Background arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="var(--bg-hover)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Value arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${gaugePercent * 2.51} 251`}
            style={{ transition: 'stroke-dasharray 0.5s ease' }}
          />
          {/* Glow effect */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke={color}
            strokeWidth="20"
            strokeLinecap="round"
            strokeDasharray={`${gaugePercent * 2.51} 251`}
            opacity={0.2}
            style={{ filter: 'blur(4px)', transition: 'stroke-dasharray 0.5s ease' }}
          />
        </svg>

        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <div className="text-3xl font-bold" style={{ color }}>
            {formatCurrency(amount)}
          </div>
          <div className="flex items-center gap-1 text-sm mt-1">
            <span style={{ color: trendColor }}>{trendIcon}</span>
            <span className="text-[var(--text-muted)]">
              {trend === 'increasing' ? 'Growing' : trend === 'decreasing' ? 'Shrinking' : 'Stable'}
            </span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[var(--border-color)]">
        <div>
          <div className="text-xs text-[var(--text-muted)]">Next income in</div>
          <div className="text-lg font-semibold">
            {daysUntilNextIncome} <span className="text-sm font-normal text-[var(--text-muted)]">days</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-[var(--text-muted)]">End of month</div>
          <div className="text-lg font-semibold">
            {formatCurrency(projectedEndOfMonth)}
          </div>
        </div>
      </div>

      {/* Daily allowance */}
      <div className="mt-4 p-3 rounded-lg" style={{ background: bgColor }}>
        <div className="flex items-center justify-between">
          <span className="text-sm" style={{ color }}>Daily allowance</span>
          <span className="text-lg font-semibold" style={{ color }}>
            {formatCurrency(amount / Math.max(1, daysUntilNextIncome))}
            <span className="text-sm font-normal text-[var(--text-muted)]">/day</span>
          </span>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { formatCurrency, formatShortDate } from '@/lib/utils';

interface ForecastPoint {
  date: string;
  value: number;
  low: number;
  high: number;
  isProjected: boolean;
}

interface NetWorthForecastChartProps {
  data: ForecastPoint[];
  height?: number;
}

const timeRanges = ['3M', '6M', '1Y', '2Y', '5Y'] as const;

export default function NetWorthForecastChart({
  data,
  height = 300,
}: NetWorthForecastChartProps) {
  const [selectedRange, setSelectedRange] = useState<typeof timeRanges[number]>('1Y');

  // Filter data based on selected range
  const rangeMonths: Record<typeof timeRanges[number], number> = {
    '3M': 3,
    '6M': 6,
    '1Y': 12,
    '2Y': 24,
    '5Y': 60,
  };

  const filteredData = data.slice(-(rangeMonths[selectedRange] + 6)); // Include 6 months history

  // Find projection start
  const projectionStartIndex = filteredData.findIndex((d) => d.isProjected);
  
  // Calculate milestones
  const currentValue = filteredData.find((d) => !d.isProjected)?.value || 0;
  const endValue = filteredData[filteredData.length - 1]?.value || 0;
  const changePercent = currentValue !== 0 ? ((endValue - currentValue) / Math.abs(currentValue)) * 100 : 0;

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: ForecastPoint }> }) => {
    if (!active || !payload?.[0]) return null;

    const point = payload[0].payload;
    return (
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-3 shadow-xl">
        <div className="text-xs text-[var(--text-muted)] mb-1">
          {formatShortDate(point.date)}
          {point.isProjected && (
            <span className="ml-2 text-[var(--accent-purple)]">• Projected</span>
          )}
        </div>
        <div className="text-lg font-semibold">{formatCurrency(point.value)}</div>
        {point.isProjected && (
          <div className="text-xs text-[var(--text-muted)] mt-1">
            Range: {formatCurrency(point.low)} – {formatCurrency(point.high)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-[var(--text-muted)] text-sm">Net Worth Forecast</h3>
          <div className="text-3xl font-semibold mt-1">{formatCurrency(endValue)}</div>
          <div className={`text-sm mt-1 ${changePercent >= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
            {changePercent >= 0 ? '↗' : '↘'} {Math.abs(changePercent).toFixed(1)}% in {selectedRange}
          </div>
        </div>
        
        {/* Time range selector */}
        <div className="flex gap-1 bg-[var(--bg-hover)] rounded-lg p-1">
          {timeRanges.map((range) => (
            <button
              key={range}
              onClick={() => setSelectedRange(range)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedRange === range
                  ? 'bg-[var(--accent-purple)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart
          data={filteredData}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            {/* Historical gradient */}
            <linearGradient id="netWorthHistorical" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity={0} />
            </linearGradient>
            
            {/* Projection gradient */}
            <linearGradient id="netWorthProjection" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity={0} />
            </linearGradient>
            
            {/* Confidence band */}
            <linearGradient id="netWorthConfidence" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity={0.15} />
              <stop offset="50%" stopColor="var(--accent-purple)" stopOpacity={0.05} />
              <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity={0.15} />
            </linearGradient>
          </defs>

          <XAxis
            dataKey="date"
            tickFormatter={(date) => {
              const d = new Date(date);
              return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            }}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickLine={false}
            interval="preserveStartEnd"
          />

          <YAxis
            tickFormatter={(value) => {
              if (Math.abs(value) >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
              if (Math.abs(value) >= 1000) return `$${(value / 1000).toFixed(0)}K`;
              return `$${value}`;
            }}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={60}
          />

          <Tooltip content={<CustomTooltip />} />

          {/* Zero line */}
          <ReferenceLine y={0} stroke="var(--text-muted)" strokeDasharray="3 3" strokeOpacity={0.3} />

          {/* Confidence band for projections */}
          <Area
            type="monotone"
            dataKey="high"
            stroke="none"
            fill="url(#netWorthConfidence)"
            fillOpacity={1}
          />
          <Area
            type="monotone"
            dataKey="low"
            stroke="none"
            fill="var(--bg-card)"
            fillOpacity={1}
          />

          {/* Main value area */}
          <Area
            type="monotone"
            dataKey="value"
            stroke="none"
            fill="url(#netWorthHistorical)"
            fillOpacity={1}
          />

          {/* Main value line */}
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--accent-cyan)"
            strokeWidth={2}
            dot={false}
            activeDot={{
              r: 6,
              fill: 'var(--accent-cyan)',
              stroke: 'var(--bg-card)',
              strokeWidth: 2,
            }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Milestones */}
      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-[var(--border-color)]">
        <div>
          <div className="text-xs text-[var(--text-muted)]">Current</div>
          <div className="text-sm font-semibold">{formatCurrency(currentValue)}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-[var(--text-muted)]">Change</div>
          <div className={`text-sm font-semibold ${endValue - currentValue >= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
            {endValue - currentValue >= 0 ? '+' : ''}{formatCurrency(endValue - currentValue)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-[var(--text-muted)]">Projected</div>
          <div className="text-sm font-semibold text-[var(--accent-purple)]">
            {formatCurrency(endValue)}
          </div>
        </div>
      </div>
    </div>
  );
}

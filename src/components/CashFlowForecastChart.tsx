'use client';

import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { formatCurrency, formatShortDate } from '@/lib/utils';

interface ForecastPoint {
  date: string;
  value: number;
  low: number;
  high: number;
  isProjected: boolean;
  annotations?: string[];
}

interface CashFlowForecastChartProps {
  data: ForecastPoint[];
  height?: number;
  showConfidenceBands?: boolean;
  annotations?: { date: string; label: string; color?: string }[];
}

export default function CashFlowForecastChart({
  data,
  height = 280,
  showConfidenceBands = true,
  annotations = [],
}: CashFlowForecastChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<ForecastPoint | null>(null);

  // Find where projection starts
  const projectionStartIndex = data.findIndex((d) => d.isProjected);
  const projectionStartDate = projectionStartIndex > 0 ? data[projectionStartIndex].date : null;

  // Calculate min/max for Y axis
  const allValues = data.flatMap((d) => [d.value, d.low, d.high]);
  const minValue = Math.min(...allValues) * 0.95;
  const maxValue = Math.max(...allValues) * 1.05;

  // Find zero line position
  const hasNegative = minValue < 0;

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: ForecastPoint }> }) => {
    if (!active || !payload?.[0]) return null;

    const point = payload[0].payload;
    return (
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-3 shadow-xl">
        <div className="text-xs text-[var(--text-muted)] mb-1">
          {formatShortDate(point.date)}
          {point.isProjected && (
            <span className="ml-2 text-[var(--accent-blue)]">• Projected</span>
          )}
        </div>
        <div className="text-lg font-semibold">{formatCurrency(point.value)}</div>
        {showConfidenceBands && point.isProjected && (
          <div className="text-xs text-[var(--text-muted)] mt-1">
            Range: {formatCurrency(point.low)} – {formatCurrency(point.high)}
          </div>
        )}
        {point.annotations && point.annotations.length > 0 && (
          <div className="mt-2 pt-2 border-t border-[var(--border-color)]">
            <div className="text-xs text-[var(--text-muted)]">Upcoming:</div>
            {point.annotations.slice(0, 3).map((ann, i) => (
              <div key={i} className="text-xs text-[var(--accent-orange)]">
                • {ann}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          onMouseMove={(e: unknown) => {
            const event = e as { activePayload?: Array<{ payload: ForecastPoint }> };
            if (event?.activePayload?.[0]) {
              setHoveredPoint(event.activePayload[0].payload);
            }
          }}
          onMouseLeave={() => setHoveredPoint(null)}
        >
          <defs>
            {/* Gradient for actual data */}
            <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity={0} />
            </linearGradient>
            
            {/* Gradient for projected data */}
            <linearGradient id="projectedGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity={0.2} />
              <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity={0} />
            </linearGradient>
            
            {/* Confidence band gradient */}
            <linearGradient id="confidenceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity={0.1} />
              <stop offset="50%" stopColor="var(--accent-blue)" stopOpacity={0.05} />
              <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity={0.1} />
            </linearGradient>
          </defs>

          <XAxis
            dataKey="date"
            tickFormatter={(date) => formatShortDate(date)}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickLine={false}
            interval="preserveStartEnd"
          />

          <YAxis
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={50}
            domain={[minValue, maxValue]}
          />

          <Tooltip content={<CustomTooltip />} />

          {/* Zero line if we have negative values */}
          {hasNegative && (
            <ReferenceLine
              y={0}
              stroke="var(--accent-red)"
              strokeDasharray="3 3"
              strokeOpacity={0.5}
            />
          )}

          {/* Projection start line */}
          {projectionStartDate && (
            <ReferenceLine
              x={projectionStartDate}
              stroke="var(--text-muted)"
              strokeDasharray="5 5"
              strokeOpacity={0.3}
            />
          )}

          {/* Confidence band (high-low range) */}
          {showConfidenceBands && (
            <Area
              type="monotone"
              dataKey="high"
              stroke="none"
              fill="url(#confidenceGradient)"
              fillOpacity={1}
              isAnimationActive={false}
            />
          )}

          {showConfidenceBands && (
            <Area
              type="monotone"
              dataKey="low"
              stroke="none"
              fill="var(--bg-card)"
              fillOpacity={1}
              isAnimationActive={false}
            />
          )}

          {/* Main value line */}
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--accent-cyan)"
            strokeWidth={2}
            fill="url(#actualGradient)"
            dot={false}
            activeDot={{
              r: 6,
              fill: 'var(--accent-cyan)',
              stroke: 'var(--bg-card)',
              strokeWidth: 2,
            }}
          />

          {/* Annotation markers */}
          {annotations.map((ann, i) => (
            <ReferenceLine
              key={i}
              x={ann.date}
              stroke={ann.color || 'var(--accent-orange)'}
              strokeDasharray="2 2"
              label={{
                value: ann.label,
                position: 'top',
                fill: ann.color || 'var(--accent-orange)',
                fontSize: 10,
              }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-2 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-[var(--accent-cyan)]" />
          <span>Actual</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-[var(--accent-cyan)] opacity-50" style={{ borderStyle: 'dashed' }} />
          <span>Projected</span>
        </div>
        {showConfidenceBands && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-2 bg-[var(--accent-blue)] opacity-20 rounded" />
            <span>Confidence Range</span>
          </div>
        )}
      </div>
    </div>
  );
}

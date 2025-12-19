'use client';

import { formatCurrency } from '@/lib/utils';

interface CategoryForecast {
  categoryId: string;
  categoryName: string;
  icon: string;
  color: string;
  currentSpend: number;
  projectedSpend: number;
  budget: number | null;
  trend: 'up' | 'down' | 'stable';
  trendPercent: number;
  confidence: number;
}

interface CategoryForecastCardProps {
  categories: CategoryForecast[];
  showAll?: boolean;
}

export default function CategoryForecastCard({
  categories,
  showAll = false,
}: CategoryForecastCardProps) {
  const displayCategories = showAll ? categories : categories.slice(0, 6);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[var(--text-muted)] text-sm">Category Forecast</h3>
        <span className="text-xs text-[var(--text-muted)]">Projected this month</span>
      </div>

      <div className="space-y-3">
        {displayCategories.map((cat) => {
          const isOverBudget = cat.budget && cat.projectedSpend > cat.budget;
          const budgetPercent = cat.budget ? (cat.projectedSpend / cat.budget) * 100 : 0;
          const currentPercent = cat.budget ? (cat.currentSpend / cat.budget) * 100 : 0;
          
          return (
            <div key={cat.categoryId} className="group">
              {/* Category header */}
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl">{cat.icon}</span>
                <span className="flex-1 text-sm font-medium">{cat.categoryName}</span>
                
                {/* Trend indicator */}
                <div className={`flex items-center gap-1 text-xs ${
                  cat.trend === 'up' ? 'text-[var(--accent-red)]' :
                  cat.trend === 'down' ? 'text-[var(--accent-green)]' :
                  'text-[var(--text-muted)]'
                }`}>
                  <span>
                    {cat.trend === 'up' ? '↑' : cat.trend === 'down' ? '↓' : '→'}
                  </span>
                  <span>{Math.abs(cat.trendPercent).toFixed(0)}%</span>
                </div>
              </div>

              {/* Progress bar */}
              {cat.budget && (
                <div className="relative h-2 bg-[var(--bg-hover)] rounded-full overflow-hidden mb-2">
                  {/* Projected fill (lighter) */}
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, budgetPercent)}%`,
                      background: isOverBudget
                        ? 'rgba(239, 68, 68, 0.3)'
                        : `${cat.color}33`,
                    }}
                  />
                  {/* Current fill (solid) */}
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, currentPercent)}%`,
                      background: isOverBudget ? 'var(--accent-red)' : cat.color,
                    }}
                  />
                  {/* Budget marker */}
                  {budgetPercent > 100 && (
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[var(--text-primary)]"
                      style={{ left: `${(100 / budgetPercent) * 100}%` }}
                    />
                  )}
                </div>
              )}

              {/* Values row */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[var(--text-muted)]">Spent:</span>
                  <span className="font-medium">{formatCurrency(cat.currentSpend)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--text-muted)]">Projected:</span>
                  <span className={`font-medium ${isOverBudget ? 'text-[var(--accent-red)]' : ''}`}>
                    {formatCurrency(cat.projectedSpend)}
                  </span>
                </div>
                {cat.budget && (
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--text-muted)]">Budget:</span>
                    <span className="font-medium text-[var(--text-muted)]">
                      {formatCurrency(cat.budget)}
                    </span>
                  </div>
                )}
              </div>

              {/* Over budget warning */}
              {isOverBudget && cat.budget && (
                <div className="mt-2 px-2 py-1 bg-[rgba(239,68,68,0.1)] rounded text-xs text-[var(--accent-red)]">
                  ⚠️ Projected {formatCurrency(cat.projectedSpend - cat.budget)} over budget
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!showAll && categories.length > 6 && (
        <button className="w-full mt-4 py-2 text-sm text-[var(--accent-blue)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors">
          View all {categories.length} categories
        </button>
      )}
    </div>
  );
}

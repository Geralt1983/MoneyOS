'use client';

import { formatCurrency } from '@/lib/utils';

interface TopCategoriesCardProps {
  categories: {
    categoryId: string;
    name: string;
    icon: string;
    spent: number;
  }[];
}

export default function TopCategoriesCard({ categories }: TopCategoriesCardProps) {
  return (
    <div className="card">
      <h3 className="text-[var(--text-muted)] text-sm mb-4">Top categories</h3>

      <ul className="space-y-3">
        {categories.map((cat, i) => (
          <li key={cat.categoryId} className="flex items-center gap-3">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: getCategoryColor(i) }}
            />
            <span className="text-lg">{cat.icon}</span>
            <span className="flex-1 text-sm">{cat.name}</span>
            <span className="text-sm font-medium">{formatCurrency(cat.spent)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function getCategoryColor(index: number): string {
  const colors = [
    'var(--accent-purple)',
    'var(--accent-orange)',
    'var(--accent-green)',
    'var(--accent-blue)',
    'var(--accent-cyan)',
  ];
  return colors[index % colors.length];
}

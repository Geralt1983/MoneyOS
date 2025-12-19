'use client';

import { Plus, Grid, Check } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/utils';

const demoRecurring = [
  { id: '1', name: 'Secu Foundation', icon: '🤝', amount: 1.00, date: 'Dec 1st', isPaid: true },
  { id: '2', name: 'Spectrum', icon: '🌐', amount: 125.00, date: 'Dec 1st', isPaid: true },
  { id: '3', name: 'Hulu', icon: '📺', amount: 35.30, date: 'Dec 5th', isPaid: true },
  { id: '4', name: 'Netflix', icon: '📺', amount: 26.68, date: 'Dec 5th', isPaid: true },
  { id: '5', name: 'Platinum Digital E...', icon: '💳', amount: 25.00, date: 'Dec 6th', isPaid: true, isCredit: true },
  { id: '6', name: 'Apple.com-bill Int...', icon: '💳', amount: 6.99, date: 'Dec 8th', isPaid: true },
  { id: '7', name: 'Audible', icon: '📚', amount: 15.96, date: 'Dec 8th', isPaid: true },
  { id: '8', name: 'Geico', icon: '🛡️', amount: 292.24, date: 'Dec 8th', isPaid: true },
  { id: '9', name: 'Ef Education Fir', icon: '📚', amount: 88.00, date: 'Dec 10th', isPaid: true },
  { id: '10', name: 'Department Of Ed...', icon: '🏛️', amount: 327.98, date: 'Dec 12th', isPaid: true },
  { id: '11', name: 'Fandango', icon: '🎬', amount: 31.66, date: 'Dec 15th', isPaid: true },
  { id: '12', name: 'Santikos Entertain...', icon: '🎬', amount: 36.83, date: 'Dec 15th', isPaid: true },
  { id: '13', name: 'Youtube Music', icon: '🎵', amount: 10.66, date: 'Dec 15th', isPaid: true },
  { id: '14', name: 'Youtube Premium', icon: '🛍️', amount: 19.74, date: 'Dec 16th', isPaid: true },
  { id: '15', name: 'At&t', icon: '📱', amount: 25.00, date: 'Overdue', isPaid: false, isOverdue: true },
  { id: '16', name: 'L Date Google Yt P...', icon: '🎬', amount: 18.14, date: 'Overdue', isPaid: false, isOverdue: true },
  { id: '17', name: 'Verizon', icon: '📱', amount: 162.41, date: 'Today', isPaid: false, isDue: true },
  { id: '18', name: 'Apple.co...', icon: '🍎', amount: 4.27, date: 'Dec 19th', isPaid: false },
  { id: '19', name: 'Mohela', icon: '🏛️', amount: 246.40, date: 'Dec 20th', isPaid: false },
  { id: '20', name: 'Spotify', icon: '🎵', amount: 12.80, date: 'Dec 20th', isPaid: false },
  { id: '21', name: 'Crunchyroll', icon: '📺', amount: 8.53, date: 'Dec 21st', isPaid: false },
  { id: '22', name: 'Myq Subs...', icon: '📱', amount: 3.99, date: 'Dec 22nd', isPaid: false },
  { id: '23', name: 'Ef Educati...', icon: '📚', amount: 201.00, date: 'Dec 24th', isPaid: false },
  { id: '24', name: 'Apple.co...', icon: '🍎', amount: 13.90, date: 'Dec 25th', isPaid: false },
  { id: '25', name: 'Disney+', icon: '🏰', amount: 21.37, date: 'Dec 26th', isPaid: false },
  { id: '26', name: 'Ef Educati...', icon: '📚', amount: 88.00, date: 'Dec 26th', isPaid: false },
  { id: '27', name: 'L Date Go...', icon: '📱', amount: 27.74, date: 'Dec 26th', isPaid: false },
];

const leftToPay = 834;
const paidSoFar = 993;

export default function RecurringPage() {
  const pieData = [
    { name: 'Paid', value: paidSoFar, color: 'var(--accent-orange)' },
    { name: 'Remaining', value: leftToPay, color: 'var(--bg-hover)' },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <span className="text-[var(--text-muted)]">🔄</span> Recurrings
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

      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-3xl font-semibold">{formatCurrency(leftToPay)}</div>
            <div className="text-[var(--text-muted)]">left to pay</div>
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
                  startAngle={90}
                  endAngle={-270}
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
            <div className="text-3xl font-semibold">{formatCurrency(paidSoFar)}</div>
            <div className="text-[var(--text-muted)]">paid so far</div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm mb-3">
          <span>▼</span>
          <span>This month</span>
        </div>

        <ul className="space-y-1">
          {demoRecurring.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 py-3 px-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors cursor-pointer"
            >
              <span className={`text-xs w-16 ${
                item.isOverdue ? 'text-[var(--accent-red)]' : 
                item.isDue ? 'text-[var(--accent-orange)]' : 
                item.isPaid ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-muted)]'
              }`}>
                {item.date}
              </span>
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-card)] flex items-center justify-center text-base">
                {item.icon}
              </div>
              <span className="flex-1 text-sm truncate">{item.name}</span>
              <span className={`text-sm font-medium ${item.isCredit ? 'text-[var(--accent-green)]' : ''} ${item.isPaid ? 'text-[var(--text-muted)]' : ''}`}>
                {formatCurrency(item.amount)}
              </span>
              {item.isPaid && (
                <Check size={16} className="text-[var(--accent-green)]" />
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

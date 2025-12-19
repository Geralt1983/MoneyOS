'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Receipt,
  Wallet,
  TrendingUp,
  Tags,
  RefreshCw,
  Settings,
  HelpCircle,
  RefreshCcw,
  Sparkles,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/forecast', label: 'Forecast', icon: Sparkles },
  { href: '/transactions', label: 'Transactions', icon: Receipt },
  { href: '/accounts', label: 'Accounts', icon: Wallet },
  { href: '/investments', label: 'Investments', icon: TrendingUp },
  { href: '/categories', label: 'Categories', icon: Tags },
  { href: '/recurring', label: 'Recurrings', icon: RefreshCw },
];

const bottomItems = [
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '/help', label: 'Get Help', icon: HelpCircle },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-[var(--bg-secondary)] border-r border-[var(--border-color)] flex flex-col z-50">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[var(--accent-blue)] rounded-lg flex items-center justify-center">
            <LayoutDashboard size={18} className="text-white" />
          </div>
        </div>
        <button className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors">
          <RefreshCcw size={18} className="text-[var(--text-muted)]" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-3 py-2 border-t border-[var(--border-color)]">
        <AccountsList />
      </div>

      <nav className="px-3 py-4 border-t border-[var(--border-color)]">
        <ul className="space-y-1">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link href={item.href} className="nav-item">
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

function AccountsList() {
  const accounts = {
    credit: [
      { name: 'Platinum Card®', balance: 5707 },
      { name: 'Additional Gold Card', balance: 76 },
    ],
    depository: [
      { name: 'Checking 4773', balance: 2559 },
      { name: 'Money Market 3777', balance: 1668 },
      { name: 'Money Market 8269', balance: 253 },
      { name: 'High Yield Savings Ac...', balance: 87 },
      { name: 'Share 0372', balance: 27 },
      { name: 'Daily Access', balance: 5 },
      { name: 'Rewards Checking', balance: 1 },
    ],
  };

  return (
    <div className="space-y-3 max-h-64 overflow-y-auto">
      <div>
        <button className="flex items-center gap-2 text-[var(--text-secondary)] text-sm w-full mb-2">
          <span className="text-xs">▼</span>
          <span>Credit card</span>
        </button>
        <ul className="space-y-1 ml-4">
          {accounts.credit.map((acc, i) => (
            <li key={i} className="flex items-center justify-between text-sm py-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--accent-blue)]" />
                <span className="text-[var(--text-secondary)] truncate max-w-[120px]">{acc.name}</span>
              </div>
              <span className="text-[var(--text-muted)]">${acc.balance.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <button className="flex items-center gap-2 text-[var(--text-secondary)] text-sm w-full mb-2">
          <span className="text-xs">▼</span>
          <span>Depository</span>
        </button>
        <ul className="space-y-1 ml-4">
          {accounts.depository.map((acc, i) => (
            <li key={i} className="flex items-center justify-between text-sm py-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--accent-blue)]" />
                <span className="text-[var(--text-secondary)] truncate max-w-[120px]">{acc.name}</span>
              </div>
              <span className="text-[var(--text-muted)]">${acc.balance.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

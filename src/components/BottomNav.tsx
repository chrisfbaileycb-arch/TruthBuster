'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const ITEMS = [
  { href: '/dashboard', label: 'Home', icon: '🏠' },
  { href: '/history', label: 'History', icon: '🗂️' },
  { href: '/scan', label: 'Scan', icon: '📷', primary: true },
  { href: '/settings/alerts', label: 'Alerts', icon: '🔔' },
  { href: '/upgrade', label: 'Plan', icon: '⭐' },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
        {ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium',
                item.primary && 'relative -top-1',
                active ? 'text-brand' : 'text-slate-400',
              )}
            >
              <span className={cn('text-lg', item.primary && 'text-2xl')}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

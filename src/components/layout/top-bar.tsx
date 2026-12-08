'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TypedText } from '@/components/app/typed-text';
import { ThemeToggle } from './theme-toggle';
import { ProfileMenu } from './profile-menu';
import type { ShellData } from '@/types';

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  bookings: 'Bookings',
  dispatch: 'Dispatch',
  customers: 'Customers',
  units: 'Fleet',
  maintenance: 'Maintenance',
  devices: 'Devices',
  sensors: 'Sensors',
  admins: 'Administrators',
  profile: 'Profile',
  new: 'New booking',
};

interface TopBarProps {
  onMenuClick: () => void;
  onSearchClick: () => void;
  onNotificationsClick: () => void;
  notificationCount: number;
  operator?: ShellData['operator'];
}

export function TopBar({ onMenuClick, onSearchClick, onNotificationsClick, notificationCount, operator }: TopBarProps) {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  const title = SEGMENT_LABELS[segments[0]] ?? 'Dashboard';
  const now = new Date();
  const day = now.getDate();
  const ord = day === 1 || day === 21 || day === 31 ? 'st' : day === 2 || day === 22 ? 'nd' : day === 3 || day === 23 ? 'rd' : 'th';
  const dateStr = `${now.toLocaleDateString('en-GB', { weekday: 'long' })}, ${now.toLocaleDateString('en-GB', { month: 'long' })} ${day}${ord} ${now.getFullYear()}`;
  const searchRef = useRef<HTMLButtonElement>(null);
  const [searchExpanded, setSearchExpanded] = useState(false);

  // Collapse the expanded search pill on outside click / Escape
  useEffect(() => {
    if (!searchExpanded) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!searchRef.current?.contains(e.target as Node)) setSearchExpanded(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSearchExpanded(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [searchExpanded]);

  return (
    <header className="sticky top-3 z-30 mx-3 flex h-14 items-center gap-3 rounded-2xl px-4 sm:px-5 py-8">
      <div className="pointer-events-none absolute inset-0 -z-10 rounded-2xl border border-white/10 bg-linear-to-r from-ink to-graphite shadow-(--shadow-md)" />
      <button
        onClick={onMenuClick}
        className="-ml-1 flex size-9 items-center justify-center rounded-md text-white/70 hover:bg-white/10 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>

      <div className="min-w-0">
        <h1 className="truncate text-base leading-tight font-semibold text-white">{title}</h1>
        <TypedText text={dateStr} className="block truncate text-[11px] leading-tight text-white/60" />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          ref={searchRef}
          onClick={() => (searchExpanded ? onSearchClick() : setSearchExpanded(true))}
          aria-expanded={searchExpanded}
          aria-label="Search"
          className={cn(
            'flex h-9 items-center gap-2 overflow-hidden rounded-full border border-white/15 bg-white/10 text-sm whitespace-nowrap text-white/70 transition-all duration-300 hover:bg-white/15',
            searchExpanded ? 'w-40 px-3 md:w-72' : 'w-9 justify-center px-0'
          )}
        >
          <Search className="size-4 shrink-0" />
          <span className={cn('hidden md:inline', !searchExpanded && 'md:hidden')}>Search…</span>
          <kbd className={cn('ml-auto hidden rounded border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/60 md:inline', !searchExpanded && 'md:hidden')}>
            Ctrl K
          </kbd>
        </button>

        <ThemeToggle />

        <button
          onClick={onNotificationsClick}
          className="relative flex size-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:bg-white/10"
          aria-label={`Notifications${notificationCount ? ` (${notificationCount})` : ''}`}
        >
          <Bell className="size-4" />
          {notificationCount > 0 && (
            <span className="tabular absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-(--brand-red) px-1 text-[10px] font-semibold text-white ring-2 ring-ink">
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </button>

        <ProfileMenu operator={operator} />
      </div>
    </header>
  );
}

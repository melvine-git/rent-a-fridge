'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Bell, ChevronRight, Menu, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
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
  const bgRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLButtonElement>(null);
  const [searchExpanded, setSearchExpanded] = useState(false);

  // Transparent until the page scrolls — GSAP fades in the background/backdrop layer
  useEffect(() => {
    const layer = bgRef.current;
    if (!layer) return;
    gsap.set(layer, { opacity: 0 });
    const onScroll = () => {
      gsap.to(layer, { opacity: window.scrollY > 8 ? 1 : 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <header className="sticky top-3 z-30 mx-3 flex h-14 items-center gap-3 rounded-2xl px-4 sm:px-5">
      <div ref={bgRef} className="pointer-events-none absolute inset-0 -z-10 rounded-2xl border bg-card/90 shadow-(--shadow-md) backdrop-blur supports-backdrop-filter:bg-card/75" />
      <button
        onClick={onMenuClick}
        className="-ml-1 flex size-9 items-center justify-center rounded-md text-foreground/70 hover:bg-muted lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>

      {/* Only on detail pages, where it is the way back; top-level pages carry their own title */}
      <nav aria-label="Breadcrumb" className={cn('hidden min-w-0 items-center gap-1.5 text-sm', segments.length > 1 && 'sm:flex')}>
        {segments.map((seg, i) => {
          const href = '/' + segments.slice(0, i + 1).join('/');
          const last = i === segments.length - 1;
          const label = SEGMENT_LABELS[seg] ?? decodeURIComponent(seg);
          return (
            <Fragment key={href}>
              {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" />}
              {last ? (
                <span className={cn('truncate font-medium text-foreground', !SEGMENT_LABELS[seg] && 'font-mono-unit text-[13px]')}>
                  {label}
                </span>
              ) : (
                <Link href={href} className="truncate text-muted-foreground hover:text-foreground">
                  {label}
                </Link>
              )}
            </Fragment>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <button
          ref={searchRef}
          onClick={() => (searchExpanded ? onSearchClick() : setSearchExpanded(true))}
          aria-expanded={searchExpanded}
          aria-label="Search"
          className={cn(
            'flex h-9 items-center gap-2 overflow-hidden rounded-full border bg-muted/40 text-sm whitespace-nowrap text-muted-foreground transition-all duration-300 hover:bg-muted',
            searchExpanded ? 'w-40 px-3 md:w-72' : 'w-9 justify-center px-0'
          )}
        >
          <Search className="size-4 shrink-0" />
          <span className={cn('hidden md:inline', !searchExpanded && 'md:hidden')}>Search…</span>
          <kbd className={cn('ml-auto hidden rounded border bg-card px-1.5 py-0.5 text-[10px] font-medium md:inline', !searchExpanded && 'md:hidden')}>
            Ctrl K
          </kbd>
        </button>

        <ThemeToggle />

        <button
          onClick={onNotificationsClick}
          className="relative flex size-9 items-center justify-center rounded-full border text-foreground/70 transition-colors hover:bg-muted"
          aria-label={`Notifications${notificationCount ? ` (${notificationCount})` : ''}`}
        >
          <Bell className="size-4" />
          {notificationCount > 0 && (
            <span className="tabular absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-(--brand-red) px-1 text-[10px] font-semibold text-white ring-2 ring-card">
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </button>

        {pathname !== '/bookings/new' && (
          <Link
            href="/bookings/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-(--brand-red) px-3 text-sm font-medium text-white shadow-(--shadow-xs) transition-colors hover:bg-(--brand-red-dark)"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">New booking</span>
          </Link>
        )}

        <ProfileMenu operator={operator} />
      </div>
    </header>
  );
}

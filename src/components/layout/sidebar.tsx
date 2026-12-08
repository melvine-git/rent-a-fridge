'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  CalendarDays,
  Truck,
  Users,
  ShieldCheck,
  Box,
  Wrench,
  Cpu,
  Activity,
  Phone,
  Mail,
  X,
  type LucideIcon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ShellData } from '@/types';

type NavItem = { href: string; label: string; icon: LucideIcon; count?: number; urgent?: boolean };

function buildNav(counts: ShellData['counts']): { section: string; items: NavItem[] }[] {
  return [
    {
      section: 'Overview',
      items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      section: 'Operations',
      items: [
        { href: '/bookings', label: 'Bookings', icon: CalendarDays, count: counts.actionsOverdue, urgent: true },
        { href: '/dispatch', label: 'Dispatch', icon: Truck, count: counts.deliveriesToday + counts.collectionsDue, urgent: counts.collectionsDue > 0 },
      ],
    },
    {
      section: 'Fleet',
      items: [
        { href: '/units', label: 'Fleet', icon: Box },
        { href: '/maintenance', label: 'Maintenance', icon: Wrench, count: counts.serviceDue, urgent: true },
      ],
    },
    {
      section: 'Monitoring',
      items: [
        { href: '/devices', label: 'Devices', icon: Cpu },
        { href: '/sensors', label: 'Sensors', icon: Activity },
      ],
    },
    {
      section: 'Accounts',
      items: [
        { href: '/customers', label: 'Customers', icon: Users },
        { href: '/admins', label: 'Admins', icon: ShieldCheck },
      ],
    },
  ];
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link 
    href="/dashboard"
    className={cn('flex items-center select-none', className)} aria-label="Andy Keery – go to dashboard">
      <Image src="/andy-keery-logo.svg" alt="Andy Keery Temperature Controlled Solutions" width={170} height={36} priority unoptimized className="dark:hidden" />
      <Image src="/andy-keery-logo-light.svg" alt="Andy Keery Temperature Controlled Solutions" width={170} height={36} priority unoptimized className="hidden dark:block" />
    </Link>
  );
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  counts: ShellData['counts'];
}

export function Sidebar({ isOpen, onClose, counts }: SidebarProps) {
  const pathname = usePathname();
  const nav = buildNav(counts);

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-sidebar-border px-5">
        <Logo />
        <button
          onClick={onClose}
          className="flex size-8 items-center justify-center rounded-md text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground lg:hidden"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main">
        {nav.map((group) => (
          <div key={group.section}>
            <div className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-sidebar-foreground/45 uppercase">
              {group.section}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative flex h-9 items-center gap-3 rounded-lg px-2.5 text-[13px] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-(--sidebar-ring)/60',
                        active
                          ? 'ml-1.5 border-l-2 border-(--brand-red) bg-(--brand-red)/10 text-sidebar-foreground'
                          : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                      )}
                    >
                      <item.icon className={cn('size-4 shrink-0', active && 'text-(--brand-red)')} strokeWidth={2.2} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {!!item.count && (
                        <span
                          className={cn(
                            'tabular min-w-5 rounded px-1.5 py-px text-center text-[11px] font-semibold',
                            active
                              ? 'bg-(--brand-red)/15 text-sidebar-foreground'
                              : item.urgent
                                ? 'bg-(--sidebar-primary) text-sidebar-primary-foreground'
                                : 'bg-sidebar-accent text-sidebar-foreground/70'
                          )}
                        >
                          {item.count}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/60 p-3">
          <div className="text-xs font-medium text-sidebar-foreground">Andy Keery Refrigeration</div>
          <div className="mt-2 space-y-1.5">
            <a href="tel:+442892622633" className="flex items-center gap-2 text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground">
              <Phone className="size-3.5" /> +44 28 9262 2633
            </a>
            <a href="mailto:info@rent-a-fridge.co.uk" className="flex items-center gap-2 text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground">
              <Mail className="size-3.5" /> info@rent-a-fridge.co.uk
            </a>
          </div>
        </div>
        <p className="mt-3 px-1 text-[11px] text-sidebar-foreground/40">
          © {new Date().getFullYear()} Andy Keery · Built by{' '}
          <a href="https://mirality.co.uk" target="_blank" rel="noopener noreferrer" className="hover:text-sidebar-foreground/70">
            Mirality
          </a>
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-3 left-3 z-40 hidden w-60 overflow-hidden rounded-2xl border border-sidebar-border bg-sidebar shadow-(--shadow-lg) lg:block">
        {content}
      </aside>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-y-3 left-3 z-50 w-64 rounded-2xl border border-sidebar-border bg-sidebar shadow-2xl lg:hidden"
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

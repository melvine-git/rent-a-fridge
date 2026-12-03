'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BellRing, CircleAlert, OctagonAlert, PackageCheck, Wrench, type LucideIcon } from 'lucide-react';
import { EmptyState } from '@/components/app/empty-state';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { AppNotification } from '@/types';
import { useMergedNotifications } from '@/components/notifications/notification-overrides';

const NEUTRAL_ICON = 'bg-blue-600/10 text-blue-600 dark:text-blue-400 ring-blue-600/20 dark:ring-blue-400/25';

const KIND_META: Record<AppNotification['kind'], { icon: LucideIcon; label: string }> = {
  BREAKDOWN: { icon: OctagonAlert, label: 'Breakdowns' },
  SERVICE_DUE: { icon: Wrench, label: 'Service due' },
  COLLECTION_OVERDUE: { icon: PackageCheck, label: 'Collections' },
  ACTION_OVERDUE: { icon: CircleAlert, label: 'Actions' },
};

type KindFilter = 'ALL' | AppNotification['kind'];

/**
 * Attention Center: actionable issues from the same derived notifications the
 * bell shows — no parallel alert system. Filter chips narrow by kind;
 * "View alerts" opens the shell's panel.
 */
export function AttentionPanel({ items: rawItems }: { items: AppNotification[] }) {
  const items = useMergedNotifications(rawItems);
  const [filter, setFilter] = useState<KindFilter>('ALL');

  const counts = useMemo(() => {
    const c: Record<AppNotification['kind'], number> = { BREAKDOWN: 0, SERVICE_DUE: 0, COLLECTION_OVERDUE: 0, ACTION_OVERDUE: 0 };
    for (const n of items) c[n.kind] += 1;
    return c;
  }, [items]);

  const visible = filter === 'ALL' ? items : items.filter((n) => n.kind === filter);
  const chips: { value: KindFilter; label: string; count: number }[] = [
    { value: 'ALL' as KindFilter, label: 'All', count: items.length },
    ...(Object.keys(KIND_META) as AppNotification['kind'][]).map((k) => ({ value: k as KindFilter, label: KIND_META[k].label, count: counts[k] })),
  ].filter((c) => c.count > 0 || c.value === 'ALL' || c.value === filter);

  return (
    <section className="flex flex-col rounded-4xl border bg-card shadow-(--shadow-xs) transition-all duration-200 hover:scale-101
      hover:shadow-(--shadow-md)">
      <header className="flex items-center justify-between gap-2 border-b px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600
            dark:text-blue-400 ring-1 ring-blue-600/20 dark:ring-blue-400/25 ring-inset">
            <BellRing className="size-4" strokeWidth={2.2} />
          </span>
          <h2 className="text-sm font-semibold text-foreground">Attention center</h2>
          {items.length > 0 && (
            <span className="tabular rounded-full bg-red-50 dark:bg-red-500/15 px-2 py-0.5 text-xs font-semibold
            text-[var(--brand-red)] ring-1 ring-red-600/15 dark:ring-red-400/30 ring-inset">{items.length}</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('open-notifications'))}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium
            whitespace-nowrap text-foreground transition-colors hover:bg-muted"
        >
          View alerts <ArrowUpRight className="size-3.5" />
        </button>
      </header>

      {items.length === 0 ? (
        <EmptyState 
          compact 
          icon={BellRing} 
          title="Nothing needs attention" 
          description="Breakdowns, overdue collections and due services will appear here." 
        />
      ) : (
        <>
          <div className="scrollbar-none flex gap-1.5 overflow-x-auto border-b px-5 py-2.5">
            {chips.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setFilter(c.value)}
                className={cn(
                  'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowraptransition-colors',
                  filter === c.value 
                  ? 'bg-linear-to-r from-[#6770D2] via-[#8B5CF6] to-[#007AFF] text-white' 
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {c.label}
                <span className={cn('tabular rounded-full px-1.5 text-[11px] font-semibold', filter === c.value ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground')}>{c.count}</span>
              </button>
            ))}
          </div>
          {visible.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No {KIND_META[filter as AppNotification['kind']]?.label.toLowerCase() ?? ''} items right now.</p>
          ) : (
            <ul className="divide-y">
              {visible.map((n) => {
                const meta = KIND_META[n.kind] ?? KIND_META.ACTION_OVERDUE;
                return (
                  <li key={n.id}>
                    <Link href={n.href} className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/40">
                      <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset', NEUTRAL_ICON)}>
                        <meta.icon className="size-4" strokeWidth={2.2} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground group-hover:underline">{n.title}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {n.description}
                          {n.description ? ' · ' : ''}
                          <span className="tabular">{formatDate(n.date)}</span>
                        </p>
                      </div>
                      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-50 transition-transform
                        group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

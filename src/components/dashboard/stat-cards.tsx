import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { AnimatedNumber } from './animated-number';
import { cn } from '@/lib/utils';

export interface StatCardItem {
  key: string;
  label: string;
  sub: string;
  icon: LucideIcon;
  href: string;
  value: number;
  format?: 'gbp';
  /** Signed % change vs the previous comparable period; only shown when real history exists */
  trend?: { pct: number; label: string };
}

/** Statistic cards in the standard card language — single row on desktop. */
export function StatCards({ items }: { items: StatCardItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {items.map((c) => (
        <Link
          key={c.key}
          href={c.href}
          className="group rounded-2xl border bg-card p-4 shadow-(--shadow-xs) transition-all duration-200 hover:scale-101 hover:shadow-(--shadow-md) sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{c.label}</span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-(--brand-red)/10 text-(--brand-red) ring-1 ring-(--brand-red)/25 dark:ring-(--brand-red)/35 ring-inset">
              <c.icon className="size-4" strokeWidth={2.2} />
            </span>
          </div>
          <p className="tabular mt-3 text-3xl font-semibold tracking-tight text-foreground">
            <AnimatedNumber value={c.value} format={c.format === 'gbp' ? 'gbp' : undefined} />
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            {c.trend ? (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular',
                  c.trend.pct >= 0
                    ? 'bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-400'
                    : 'bg-(--brand-red)/10 text-(--brand-red)'
                )}
              >
                {c.trend.pct >= 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                {Math.abs(c.trend.pct)}%
              </span>
            ) : null}
            <span className="truncate">{c.trend ? c.trend.label : c.sub}</span>
          </p>
        </Link>
      ))}
    </div>
  );
}

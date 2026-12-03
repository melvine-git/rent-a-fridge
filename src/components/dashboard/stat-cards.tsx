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

/** Statistic cards in a 2-column grid — white surfaces, pink icon chips, optional trends. */
export function StatCards({ items }: { items: StatCardItem[] }) {
  return (
    <div className="grid h-full grid-cols-2 gap-3 lg:gap-4">
      {items.map((c) => (
        <Link
          key={c.key}
          href={c.href}
          className="group rounded-4xl border bg-card p-4 shadow-(--shadow-xs) transition-all duration-200 hover:scale-101
            hover:border-border hover:shadow-(--shadow-md) sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{c.label}</span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-pink-600/10 text-pink-600 ring-1
              ring-pink-600/20 ring-inset dark:text-pink-400 dark:ring-pink-400/25">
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
                    ? 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-400' 
                    : 'bg-red-600/10 text-red-700 dark:text-red-400'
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

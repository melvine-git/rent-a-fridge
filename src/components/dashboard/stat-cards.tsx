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

/** Statistic cards as colourless glass tiles for the gradient hero — single row on desktop. */
export function StatCards({ items }: { items: StatCardItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {items.map((c) => (
        <Link
          key={c.key}
          href={c.href}
          className="group rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md transition-all duration-200 hover:scale-101 hover:bg-white/15 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-white/70 uppercase">{c.label}</span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/15 text-white ring-1 ring-white/20 ring-inset">
              <c.icon className="size-4" strokeWidth={2.2} />
            </span>
          </div>
          <p className="tabular mt-3 text-3xl font-semibold tracking-tight text-white">
            <AnimatedNumber value={c.value} format={c.format === 'gbp' ? 'gbp' : undefined} />
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/65">
            {c.trend ? (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular',
                  c.trend.pct >= 0 ? 'bg-emerald-400/20 text-emerald-100' : 'bg-red-400/25 text-red-100'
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

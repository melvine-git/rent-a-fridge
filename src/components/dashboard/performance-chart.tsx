'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GBP } from '@/lib/domain';
import { cn } from '@/lib/utils';

export interface PerformancePeriod {
  key: string;
  label: string;
  revenue: number;
  bookings: number;
}

export interface PerformanceData {
  weeks: PerformancePeriod[];
  months: PerformancePeriod[];
  years: PerformancePeriod[];
}

type Range = keyof PerformanceData;

const RANGES: { id: Range; label: string; noun: string }[] = [
  { id: 'weeks', label: 'Weeks', noun: 'week' },
  { id: 'months', label: 'Months', noun: 'month' },
  { id: 'years', label: 'Years', noun: 'year' },
];

const compactGBP = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', notation: 'compact', maximumFractionDigits: 1 });

/**
 * Interactive revenue chart with a Weeks / Months / Years selector.
 * CSS bar columns with a hover tooltip (revenue + bookings); bars animate
 * subtly when the timeline changes. Current period is highlighted in brand red.
 */
export function PerformanceChart({ data }: { data: PerformanceData }) {
  const [range, setRange] = useState<Range>('months');
  const [hovered, setHovered] = useState<string | null>(null);

  const rows = data[range];
  const noun = RANGES.find((r) => r.id === range)!.noun;
  const max = Math.max(...rows.map((m) => m.revenue), 1);
  const active = rows.find((m) => m.key === hovered) ?? null;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        {/* Readout pinned above the plot so the hovered period is always legible */}
        <div className="flex h-9 min-w-0 flex-1 items-center rounded-lg bg-muted/60 px-3">
          {active ? (
            <p className="truncate text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{active.label}</span>
              <span className="mx-1.5 text-border">·</span>
              <span className="tabular font-semibold text-foreground">{GBP.format(active.revenue)}</span>
              <span className="mx-1.5 text-border">·</span>
              {active.bookings} {active.bookings === 1 ? 'booking' : 'bookings'}
            </p>
          ) : (
            <p className="truncate text-xs text-muted-foreground">Hover a {noun} for details</p>
          )}
        </div>

        {/* Timeline selector */}
        <div className="flex shrink-0 items-center gap-0.5 rounded-lg border bg-muted/40 p-0.5" role="tablist" aria-label="Chart timeline">
          {RANGES.map((r) => (
            <button
              key={r.id}
              role="tab"
              aria-selected={range === r.id}
              onClick={() => {
                setRange(r.id);
                setHovered(null);
              }}
              className={cn(
                'h-7 rounded-md px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--ring)/50',
                range === r.id ? 'bg-card text-foreground shadow-(--shadow-xs)' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={range}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="flex h-40 items-end gap-1 border-b border-border/70 sm:gap-2"
        >
          {rows.map((m, i) => {
            const current = i === rows.length - 1;
            const pct = m.revenue > 0 ? Math.max((m.revenue / max) * 100, 3) : 0;
            return (
              <button
                key={m.key}
                type="button"
                onMouseEnter={() => setHovered(m.key)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(m.key)}
                onBlur={() => setHovered(null)}
                aria-label={`${m.label}: ${GBP.format(m.revenue)}, ${m.bookings} bookings`}
                className="group flex h-full min-w-0 flex-1 flex-col justify-end outline-none"
              >
                <span
                  className={cn(
                    'mb-1.5 block truncate text-center text-[10px] font-medium tabular transition-colors',
                    hovered === m.key || current ? 'text-foreground' : 'text-muted-foreground/60'
                  )}
                >
                  {m.revenue > 0 ? compactGBP.format(m.revenue) : '—'}
                </span>
                <motion.span
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.08 + i * 0.04 }}
                  style={{ height: m.revenue === 0 ? '2px' : `${pct}%`, transformOrigin: 'bottom' }}
                  className={cn(
                    'block w-full rounded-t-md transition-colors',
                    m.revenue === 0
                      ? 'h-0.5 bg-muted'
                      : current
                        ? 'bg-(--brand-red) group-hover:bg-(--brand-red-dark)'
                        : 'bg-muted-foreground/35 group-hover:bg-muted-foreground/55'
                  )}
                />
                <span className={cn('mt-1.5 truncate text-center text-[11px]', current ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                  {m.label}
                </span>
                <span className="truncate text-center text-[10px] text-muted-foreground/70 tabular">
                  {m.bookings} {m.bookings === 1 ? 'bk' : 'bks'}
                </span>
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      <p className="mt-2 text-right text-[11px] text-muted-foreground/70">
        Revenue billed, incl. VAT · {range === 'weeks' ? 'last 8 weeks' : range === 'months' ? 'last 6 months' : 'last 5 years'}
      </p>
    </div>
  );
}

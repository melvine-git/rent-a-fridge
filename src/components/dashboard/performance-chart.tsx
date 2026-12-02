'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { GBP } from '@/lib/domain';
import { cn } from '@/lib/utils';

export interface PerformanceMonth {
  key: string;
  label: string;
  revenue: number;
  bookings: number;
}

const compactGBP = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', notation: 'compact', maximumFractionDigits: 1 });

/**
 * Interactive monthly revenue chart: CSS bar columns with a hover tooltip
 * (revenue + bookings) and a highlighted current month. Bars grow in on mount.
 */
export function PerformanceChart({ months }: { months: PerformanceMonth[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const max = Math.max(...months.map((m) => m.revenue), 1);
  const active = months.find((m) => m.key === hovered) ?? null;

  return (
    <div>
      {/* Readout pinned above the plot so the hovered month is always legible */}
      <div className="mb-2 flex h-9 items-center justify-between gap-3 rounded-lg bg-muted/60 px-3">
        {active ? (
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{active.label}</span>
            <span className="mx-1.5 text-border">·</span>
            <span className="tabular font-semibold text-foreground">{GBP.format(active.revenue)}</span>
            <span className="mx-1.5 text-border">·</span>
            {active.bookings} {active.bookings === 1 ? 'booking' : 'bookings'}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Hover a month for details</p>
        )}
        <p className="shrink-0 text-[11px] text-muted-foreground/70">incl. VAT</p>
      </div>

      <div className="flex h-36 items-end gap-1.5 border-b border-border/70 sm:gap-3">
        {months.map((m, i) => {
          const current = i === months.length - 1;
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
                  'mb-1.5 block text-center text-[10px] font-medium tabular transition-colors',
                  hovered === m.key || current ? 'text-foreground' : 'text-muted-foreground/60'
                )}
              >
                {m.revenue > 0 ? compactGBP.format(m.revenue) : '—'}
              </span>
              <motion.span
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 + i * 0.06 }}
                style={{ height: m.revenue === 0 ? '2px' : `${pct}%`, transformOrigin: 'bottom' }}
                className={cn(
                  'block w-full rounded-t-md transition-colors',
                  m.revenue === 0
                    ? 'h-0.5 bg-muted'
                    : current
                      ? 'bg-[var(--brand-red)] group-hover:bg-[var(--brand-red-dark)]'
                      : 'bg-muted-foreground/35 group-hover:bg-muted-foreground/55'
                )}
              />
              <span className={cn('mt-1.5 text-center text-[11px]', current ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                {m.label}
              </span>
              <span className="text-center text-[10px] text-muted-foreground/70 tabular">
                {m.bookings} {m.bookings === 1 ? 'bk' : 'bks'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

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

const W = 640;
const H = 180;
const PAD_X = 12;
const PAD_TOP = 14;
const PAD_BOTTOM = 26;
const SERIES = 'var(--brand-red)';

/** Catmull-Rom → cubic bezier smoothing for a gentle line curve. */
function smoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

/**
 * Revenue line chart with a Weeks / Months / Years selector. Brand-red line over a
 * low-opacity red gradient area; hover shows a pinned readout. Animates
 * subtly when the timeline changes.
 */
export function PerformanceChart({ data }: { data: PerformanceData }) {
  const [range, setRange] = useState<Range>('months');
  const [hovered, setHovered] = useState<string | null>(null);

  const rows = data[range];
  const noun = RANGES.find((r) => r.id === range)!.noun;
  const max = Math.max(...rows.map((m) => m.revenue), 1);
  const active = rows.find((m) => m.key === hovered) ?? null;

  const innerH = H - PAD_TOP - PAD_BOTTOM;
  const pts = rows.map((m, i) => ({
    ...m,
    x: PAD_X + (i * (W - 2 * PAD_X)) / Math.max(rows.length - 1, 1),
    y: PAD_TOP + innerH - (m.revenue / max) * innerH,
  }));
  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1]?.x ?? PAD_X} ${H - PAD_BOTTOM} L ${pts[0]?.x ?? PAD_X} ${H - PAD_BOTTOM} Z`;
  const activePt = pts.find((p) => p.key === hovered) ?? null;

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
            <p className="truncate text-xs text-muted-foreground">Hover the chart for details</p>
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
          onMouseLeave={() => setHovered(null)}
        >
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-44 w-full" role="img" aria-label={`Revenue by ${noun}`}>
            <defs>
              <linearGradient id="rev-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SERIES} stopOpacity="0.25" />
                <stop offset="100%" stopColor={SERIES} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* baseline */}
            <line x1={PAD_X} y1={H - PAD_BOTTOM} x2={W - PAD_X} y2={H - PAD_BOTTOM} stroke="var(--border)" strokeWidth="1" />

            <motion.path d={area} fill="url(#rev-gradient)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.3 }} />
            <motion.path
              d={line}
              fill="none"
              stroke={SERIES}
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />

            {/* hovered point */}
            {activePt && (
              <>
                <line x1={activePt.x} y1={activePt.y} x2={activePt.x} y2={H - PAD_BOTTOM} stroke={SERIES} strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx={activePt.x} cy={activePt.y} r="4.5" fill={SERIES} stroke="var(--card)" strokeWidth="2" />
              </>
            )}

            {/* x labels */}
            {pts.map((p) => (
              <text
                key={p.key}
                x={p.x}
                y={H - 8}
                textAnchor="middle"
                className={cn('fill-(--muted-foreground) text-[10px]', p.key === hovered && 'font-semibold')}
                style={{ fontWeight: p.key === hovered ? 600 : 400 }}
              >
                {p.label}
              </text>
            ))}

            {/* per-point hover zones */}
            {pts.map((p) => {
              const w = (W - 2 * PAD_X) / rows.length;
              return (
                <rect
                  key={`hit-${p.key}`}
                  x={p.x - w / 2}
                  y={0}
                  width={w}
                  height={H - PAD_BOTTOM}
                  fill="transparent"
                  onMouseEnter={() => setHovered(p.key)}
                  onFocus={() => setHovered(p.key)}
                >
                  <title>{`${p.label}: ${GBP.format(p.revenue)}, ${p.bookings} bookings`}</title>
                </rect>
              );
            })}
          </svg>
        </motion.div>
      </AnimatePresence>

      <p className="mt-2 text-right text-[11px] text-muted-foreground/70">
        Revenue billed, incl. VAT · {range === 'weeks' ? 'last 8 weeks' : range === 'months' ? 'last 6 months' : 'last 5 years'}
      </p>
    </div>
  );
}

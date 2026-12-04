'use client';

import { useMemo, useRef, useState } from 'react';
import { formatDateTime, formatReading } from '@/lib/whysor-display';

export interface ChartPoint {
  t: string;
  v: number;
}

const W = 720;
const H = 240;
const PAD_L = 48;
const PAD_R = 12;
const PAD_T = 12;
const PAD_B = 28;
const LINE = 'var(--brand-blue)';

function axisLabel(ms: number, spanMs: number): string {
  const d = new Date(ms);
  return spanMs <= 36 * 3_600_000
    ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/**
 * Time-series line chart for one sensor. The x-axis spans the selected window (so gaps in the
 * data stay visible); segments are drawn straight between readings — no smoothing — so the
 * line never implies values that were not measured.
 */
export function MeasurementChart({ points, tag, from, to }: { points: ChartPoint[]; tag: string; from: string; to: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const geo = useMemo(() => {
    const x0 = Date.parse(from);
    const x1 = Math.max(Date.parse(to), x0 + 1);
    const values = points.map((p) => p.v);
    let lo = Math.min(...values);
    let hi = Math.max(...values);
    if (lo === hi) {
      lo -= 1;
      hi += 1;
    }
    const pad = (hi - lo) * 0.1;
    lo -= pad;
    hi += pad;
    const innerW = W - PAD_L - PAD_R;
    const innerH = H - PAD_T - PAD_B;
    const sx = (ms: number) => PAD_L + ((ms - x0) / (x1 - x0)) * innerW;
    const sy = (v: number) => PAD_T + innerH - ((v - lo) / (hi - lo)) * innerH;
    const pts = points.map((p) => ({ ...p, ms: Date.parse(p.t), x: sx(Date.parse(p.t)), y: sy(p.v) }));
    const line = pts.map((p, i) => `${i ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const base = H - PAD_B;
    const area = pts.length > 1 ? `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${base} L ${pts[0].x.toFixed(1)} ${base} Z` : '';
    const yTicks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
    const xTicks = Array.from({ length: 5 }, (_, i) => x0 + ((x1 - x0) * i) / 4);
    return { pts, line, area, yTicks, xTicks, sx, sy, span: x1 - x0, base };
  }, [points, from, to]);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !geo.pts.length) return;
    const vx = ((e.clientX - rect.left) / rect.width) * W;
    // Binary search for the nearest point by x
    let lo = 0;
    let hi = geo.pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (geo.pts[mid].x < vx) lo = mid;
      else hi = mid;
    }
    setHover(Math.abs(geo.pts[lo].x - vx) <= Math.abs(geo.pts[hi].x - vx) ? lo : hi);
  };

  const active = hover !== null ? geo.pts[hover] : null;

  return (
    <div>
      <div className="mb-2 flex h-8 items-center rounded-lg bg-muted/60 px-3 text-xs text-muted-foreground" aria-live="polite">
        {active ? (
          <span className="truncate">
            <span className="tabular font-semibold text-foreground">{formatReading(active.v, tag)}</span>
            <span className="mx-1.5 text-border">·</span>
            {formatDateTime(active.t)} UTC
          </span>
        ) : (
          <span className="truncate">Hover the chart to inspect a reading</span>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full touch-none select-none"
        role="img"
        aria-label={`Measurement history, ${points.length} points`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="measurement-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={LINE} stopOpacity="0.3" />
            <stop offset="100%" stopColor={LINE} stopOpacity="0" />
          </linearGradient>
        </defs>

        {geo.yTicks.map((v) => (
          <g key={v}>
            <line x1={PAD_L} x2={W - PAD_R} y1={geo.sy(v)} y2={geo.sy(v)} stroke="var(--border)" strokeDasharray="2 4" />
            <text x={PAD_L - 8} y={geo.sy(v) + 3} textAnchor="end" className="fill-(--muted-foreground) text-[10px] tabular-nums">
              {formatReading(v, tag)}
            </text>
          </g>
        ))}
        {geo.xTicks.map((ms, i) => (
          <text key={ms} x={geo.sx(ms)} y={H - 8} textAnchor={i === 0 ? 'start' : i === geo.xTicks.length - 1 ? 'end' : 'middle'} className="fill-(--muted-foreground) text-[10px]">
            {axisLabel(ms, geo.span)}
          </text>
        ))}

        {geo.area && <path d={geo.area} fill="url(#measurement-area)" />}
        {geo.pts.length > 1 ? (
          <path d={geo.line} fill="none" stroke={LINE} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
        ) : (
          geo.pts.map((p) => <circle key={p.t} cx={p.x} cy={p.y} r="3.5" fill={LINE} />)
        )}

        {active && (
          <>
            <line x1={active.x} x2={active.x} y1={PAD_T} y2={geo.base} stroke={LINE} strokeOpacity="0.35" strokeDasharray="3 3" />
            <circle cx={active.x} cy={active.y} r="4.5" fill={LINE} stroke="var(--card)" strokeWidth="2" />
          </>
        )}
      </svg>
    </div>
  );
}

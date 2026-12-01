import Link from 'next/link';
import { Boxes, TriangleAlert, Wrench, KeyRound } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FleetStats {
  total: number;
  onHire: number;
  maintenance: number;
  brokenDown: number;
}

const CARDS = [
  { key: 'total', label: 'Total units', sub: 'Fleet size', icon: Boxes, iconCls: 'bg-red-50 text-[var(--brand-red)] ring-red-600/15', accent: 'text-foreground' },
  { key: 'onHire', label: 'On hire', sub: 'Out with customers', icon: KeyRound, iconCls: 'bg-blue-50 text-blue-600 ring-blue-600/15', accent: 'text-blue-700' },
  { key: 'maintenance', label: 'Under maintenance', sub: 'Being serviced', icon: Wrench, iconCls: 'bg-amber-50 text-amber-600 ring-amber-600/15', accent: 'text-amber-700' },
  { key: 'brokenDown', label: 'Broken down', sub: 'Needs attention', icon: TriangleAlert, iconCls: 'bg-stone-100 text-stone-700 ring-stone-600/15', accent: 'text-stone-800' },
] as const;

/** Four fleet statistics cards in a seamless right-to-left marquee belt. */
export function StatCards({ stats }: { stats: FleetStats }) {
  const renderCard = (c: (typeof CARDS)[number], decorative: boolean) => (
    <Link
      key={c.key}
      href="/units"
      data-motion={decorative ? undefined : ''}
      aria-hidden={decorative || undefined}
      tabIndex={decorative ? -1 : undefined}
      className="hover-lift group w-44 shrink-0 rounded-2xl border bg-white p-4 shadow-(--shadow-xs) sm:w-52 sm:p-5 lg:w-60"
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn('flex size-9 items-center justify-center rounded-lg ring-1 ring-inset', c.iconCls)}>
          <c.icon className="size-4.5" strokeWidth={2.2} />
        </span>
      </div>
      <p className={cn('tabular mt-3 text-3xl font-bold tracking-tight sm:text-4xl', c.accent)}>{stats[c.key]}</p>
      <p className="mt-1 text-[13px] font-medium text-foreground">{c.label}</p>
      <p className="text-xs text-muted-foreground">{c.sub}</p>
    </Link>
  );

  return (
    <div className="marquee-viewport scrollbar-none group">
      <div className="animate-marquee-x flex w-max group-hover:paused">
        <div className="flex gap-3 pr-3 lg:gap-4 lg:pr-4">{CARDS.map((c) => renderCard(c, false))}</div>
        <div aria-hidden="true" className="flex gap-3 pr-3 lg:gap-4 lg:pr-4">
          {CARDS.map((c) => renderCard(c, true))}
        </div>
      </div>
    </div>
  );
}

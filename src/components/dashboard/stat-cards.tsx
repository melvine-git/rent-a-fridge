import Link from 'next/link';
import { Boxes, TriangleAlert, Wrench, KeyRound } from 'lucide-react';
import { AnimatedNumber } from './animated-number';
import { cn } from '@/lib/utils';

export interface FleetStats {
  total: number;
  onHire: number;
  maintenance: number;
  brokenDown: number;
}

const NEUTRAL_ICON = 'bg-stone-100 text-stone-600 ring-stone-600/15';

const CARDS = [
  { key: 'total', label: 'Total units', sub: 'Fleet size', icon: Boxes },
  { key: 'onHire', label: 'On hire', sub: 'Out with customers', icon: KeyRound },
  { key: 'maintenance', label: 'Under maintenance', sub: 'Being serviced', icon: Wrench },
  { key: 'brokenDown', label: 'Broken down', sub: 'Needs attention', icon: TriangleAlert },
] as const;

/** Four fleet statistics cards in a clean responsive grid. */
export function StatCards({ stats }: { stats: FleetStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {CARDS.map((c) => (
        <Link
          key={c.key}
          href="/units"
          className="group rounded-xl border bg-white p-4 shadow-(--shadow-xs) transition-all hover:border-stone-300 hover:shadow-(--shadow-md) sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{c.label}</span>
            <span className={cn('flex size-8 items-center justify-center rounded-lg ring-1 ring-inset', NEUTRAL_ICON)}>
              <c.icon className="size-4" strokeWidth={2.2} />
            </span>
          </div>
          <p className="tabular mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            <AnimatedNumber value={stats[c.key]} />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{c.sub}</p>
        </Link>
      ))}
    </div>
  );
}

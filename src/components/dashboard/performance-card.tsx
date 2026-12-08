import Link from 'next/link';
import { ArrowUpRight, ChartColumn } from 'lucide-react';
import { AnimatedNumber } from './animated-number';
import { PerformanceChart, type PerformanceData } from './performance-chart';

export interface PerformanceKpis {
  /** Billed revenue for the current (partial) month, incl. VAT */
  revenue: number;
  bookings: number;
  /** Share of the fleet currently on hire, 0–100 */
  utilisation: number;
  activeHires: number;
  monthLabel: string;
}

/** Business Performance Overview: month-to-date KPIs plus a revenue/booking chart with timeline selector. */
export function PerformanceCard({ data, kpis }: { data: PerformanceData; kpis: PerformanceKpis }) {
  const stats = [
    {
      label: `Revenue · ${kpis.monthLabel}`,
      value: <AnimatedNumber value={kpis.revenue} format="gbp" />,
      sub: 'Billed, incl. VAT',
    },
    {
      label: 'Bookings',
      value: <AnimatedNumber value={kpis.bookings} />,
      sub: `${kpis.activeHires} hire ${kpis.activeHires === 1 ? 'group' : 'groups'} live`,
    },
    {
      label: 'Utilisation',
      value: <AnimatedNumber value={kpis.utilisation} format="percent" />,
      sub: 'Of fleet on hire',
      progress: kpis.utilisation,
    },
  ];

  return (
    <section className="flex flex-col rounded-4xl border bg-card shadow-(--shadow-xs) transition-all duration-200 hover:scale-101 hover:shadow-(--shadow-md)">
      <header className="flex items-center justify-between gap-2 border-b px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-(--brand-red)/10 text-(--brand-red) ring-1 ring-(--brand-red)/25 ring-inset dark:text-(--brand-red) dark:ring-(--brand-red)/35">
            <ChartColumn className="size-4" strokeWidth={2.2} />
          </span>
          <h2 className="text-sm font-semibold text-foreground">Business performance</h2>
        </div>
        <Link href="/bookings" className="inline-flex items-center gap-1 text-xs font-medium text-(--brand-red) transition-colors hover:underline">
          View bookings <ArrowUpRight className="size-3.5" />
        </Link>
      </header>

      <div className="grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {stats.map((s) => (
          <div key={s.label} className="px-5 py-4">
            <p className="text-[13px] font-medium text-muted-foreground">{s.label}</p>
            <p className="tabular mt-1.5 text-2xl font-bold tracking-tight text-foreground">{s.value}</p>
            <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              {s.sub}
              {'progress' in s && s.progress !== undefined && (
                <span className="h-1 w-16 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-(--brand-red) transition-[width] duration-700" style={{ width: `${Math.min(100, Math.max(0, s.progress))}%` }} />
                </span>
              )}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t px-5 py-4">
        <PerformanceChart data={data} />
      </div>
    </section>
  );
}

import Link from 'next/link';
import { ArrowUpRight, CalendarPlus, History, PackageCheck, Truck, Wrench, type LucideIcon } from 'lucide-react';
import { EmptyState } from '@/components/app/empty-state';
import { formatTimeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface ActivityItem {
  id: string;
  kind: 'DELIVERED' | 'COLLECTED' | 'BOOKED' | 'SERVICE';
  at: string;
  title: string;
  detail: string;
  href: string;
}

const NEUTRAL_ICON = 'bg-graphite/10 text-graphite dark:text-ash ring-graphite/35 dark:ring-smoke/40';

const KIND_META: Record<ActivityItem['kind'], { icon: LucideIcon }> = {
  DELIVERED: { icon: Truck },
  COLLECTED: { icon: PackageCheck },
  BOOKED: { icon: CalendarPlus },
  SERVICE: { icon: Wrench },
};

/** Recent Activity: signed jobs, new bookings and service work, newest first. */
export function RecentActivityCard({ items }: { items: ActivityItem[] }) {
  return (
    <section className="flex flex-col rounded-4xl border bg-card shadow-(--shadow-xs) transition-all duration-200 hover:scale-101 hover:shadow-(--shadow-md)">
      <header className="flex items-center justify-between gap-2 border-b px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-(--brand-red)/10 text-(--brand-red) dark:text-(--brand-red) ring-1 ring-(--brand-red)/25 dark:ring-(--brand-red)/35 ring-inset">
            <History className="size-4" strokeWidth={2.2} />
          </span>
          <h2 className="text-sm font-semibold text-foreground">Recent activity</h2>
        </div>
      </header>
      {items.length === 0 ? (
        <EmptyState compact icon={History} title="No activity yet" description="Deliveries, collections and service work will show up here." />
      ) : (
        <ul className="divide-y">
          {items.map((a) => {
            const meta = KIND_META[a.kind];
            return (
              <li key={a.id}>
                <Link href={a.href} className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/40">
                  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset', NEUTRAL_ICON)}>
                    <meta.icon className="size-4" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground group-hover:underline">{a.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {a.detail}
                      {a.detail ? ' · ' : ''}
                      <span className="tabular">{formatTimeAgo(a.at)}</span>
                    </p>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

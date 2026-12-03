import Link from 'next/link';
import { ArrowUpRight, CalendarPlus, Refrigerator, Truck, Users, type LucideIcon } from 'lucide-react';

const NEUTRAL_ICON = 'bg-pink-600/10 text-pink-600 dark:text-pink-400 ring-pink-600/20 dark:ring-pink-400/25';

const ACTIONS: { href: string; label: string; sub: string; icon: LucideIcon }[] = [
  { href: '/bookings/new', label: 'New booking', sub: 'Reserve units for a customer', icon: CalendarPlus },
  { href: '/dispatch', label: 'Dispatch', sub: "Today's deliveries & collections", icon: Truck },
  { href: '/units', label: 'Fleet', sub: 'Add or service units', icon: Refrigerator },
  { href: '/customers', label: 'Customers', sub: 'Contacts & hire history', icon: Users },
];

/** Quick Actions: one-click shortcuts to the most common workflows. */
export function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {ACTIONS.map((a) => (
        <Link
          key={a.href}
          href={a.href}
          className="hover-lift group flex items-center gap-3 rounded-2xl border bg-card p-3.5 shadow-(--shadow-xs) sm:p-4"
        >
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${NEUTRAL_ICON}`}>
            <a.icon className="size-5" strokeWidth={2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">{a.label}</span>
            <span className="block truncate text-xs text-muted-foreground">{a.sub}</span>
          </span>
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-40 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
        </Link>
      ))}
    </div>
  );
}

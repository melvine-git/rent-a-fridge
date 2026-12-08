import { getDashboardData, getShellData } from '@/lib/actions';
import { getSessionAdmin } from '@/lib/auth';
import { greeting } from '@/lib/format';
import { StatCards, type StatCardItem } from '@/components/dashboard/stat-cards';
import { PerformanceCard } from '@/components/dashboard/performance-card';
import { FleetOverviewCard } from '@/components/dashboard/fleet-overview-card';
import { FleetManagement, type FleetRow } from '@/components/dashboard/fleet-management';
import { UpcomingBookingsCard, type UpcomingBookingRow } from '@/components/dashboard/upcoming-bookings-card';
import { AttentionPanel } from '@/components/dashboard/attention-panel';
import { RecentActivityCard } from '@/components/dashboard/recent-activity-card';
import { bookingGroupStatus, unitDisplayStatus } from '@/lib/domain';
import { Boxes, ChartLine, KeyRound, Wrench } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [data, shell, admin] = await Promise.all([getDashboardData(), getShellData(), getSessionAdmin()]);
  const { units, upcoming, today } = data;

  // Fleet statistics — counted from live unit records and their display status
  const display = units.map((u) => unitDisplayStatus(u));
  const total = units.length;
  const onHire = display.filter((s) => s === 'ON_HIRE').length;
  const available = display.filter((s) => s === 'AVAILABLE').length;
  const servicing = display.filter((s) => s === 'MAINTENANCE' || s === 'BREAKDOWN').length;
  const slices = [
    { label: 'Available', value: available, color: '#9C9B9B' },
    { label: 'On hire', value: onHire, color: '#3A3A3A' },
    { label: 'Under maintenance', value: display.filter((s) => s === 'MAINTENANCE').length, color: '#6B6B6B' },
    { label: 'Broken down', value: display.filter((s) => s === 'BREAKDOWN').length, color: '#BF2216' },
  ];

  // Stat cards — fleet counts plus billed revenue; only revenue has real
  // historical data (monthly aggregates), so only it shows a trend.
  const months = data.performance.months;
  const thisMonth = months.at(-1);
  const lastMonth = months.at(-2);
  const revenueTrend =
    thisMonth && lastMonth && lastMonth.revenue > 0
      ? { pct: Math.round(((thisMonth.revenue - lastMonth.revenue) / lastMonth.revenue) * 100), label: 'vs last month' }
      : undefined;
  const statItems: StatCardItem[] = [
    { key: 'total', label: 'Total units', sub: 'Fleet size', icon: Boxes, href: '/units', value: total },
    { key: 'onHire', label: 'On hire', sub: 'Out with customers', icon: KeyRound, href: '/units', value: onHire },
    { key: 'servicing', label: 'In service', sub: 'Maintenance & breakdown', icon: Wrench, href: '/maintenance', value: servicing },
    {
      key: 'revenue',
      label: 'Revenue',
      sub: `Billed in ${thisMonth?.label ?? 'this month'}`,
      icon: ChartLine,
      href: '/bookings',
      value: thisMonth?.revenue ?? 0,
      format: 'gbp',
      trend: revenueTrend,
    },
  ];

  // Fleet rows — on-hire units show their hire site; everything else is in the yard
  const siteByUnit = new Map(data.hires.map((h) => [h.unitId, h.deliveryAddress]));
  const fleetRows: FleetRow[] = [...units]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((u) => ({
      id: u.id,
      unitType: u.unitType,
      status: unitDisplayStatus(u),
      location: siteByUnit.get(u.id),
    }));

  // Upcoming bookings — already one row per booking (grouped by reference), soonest first
  const upcomingRows: UpcomingBookingRow[] = upcoming.slice(0, 5).map((u) => ({
    reference: u.reference,
    customer: u.lines[0].customer.name,
    startDate: u.startDate,
    status: bookingGroupStatus(u.lines.map((l) => l.status)),
    late: u.startDate < today,
  }));

  // Attention Center — the same derived notifications the bell shows, worst first
  const attention = shell.notifications.slice(0, 5);

  // Business performance — current month KPIs from the monthly aggregates
  const activeHires = new Set(data.hires.map((h) => h.groupId ?? h.id)).size;
  const performanceKpis = {
    revenue: thisMonth?.revenue ?? 0,
    bookings: thisMonth?.bookings ?? 0,
    utilisation: total > 0 ? (onHire / total) * 100 : 0,
    activeHires,
    monthLabel: new Date().toLocaleDateString('en-GB', { month: 'long' }),
  };

  return (
    <div className="space-y-5 lg:space-y-6">
      <section className="rounded-4xl border border-white/10 bg-linear-to-r from-[#3A3A3A] to-[#525252] p-5 shadow-(--shadow-md) sm:p-6">
        <div className="mb-5">
          <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {greeting()}{admin ? `, ${admin.username}` : ''}
          </h2>
          <p className="mt-1 text-sm text-white/75">Here&apos;s what&apos;s going on today.</p>
        </div>
        <StatCards items={statItems} />
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <div className="space-y-4 lg:space-y-5">
          <PerformanceCard data={data.performance} kpis={performanceKpis} />
          <FleetOverviewCard slices={slices} total={units.length} />
          <RecentActivityCard items={data.activity} />
        </div>
        <div className="space-y-4 lg:space-y-5">
          <FleetManagement rows={fleetRows} />
          <UpcomingBookingsCard rows={upcomingRows} />
          <AttentionPanel items={attention} />
        </div>
      </div>
    </div>
  );
}

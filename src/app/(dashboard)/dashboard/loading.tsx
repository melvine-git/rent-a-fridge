import { Skeleton } from '@/components/ui/skeleton';

/** Route-level loading state for the dashboard, mirroring the page layout. */
export default function DashboardLoading() {
  return (
    <div className="space-y-5 lg:space-y-6" aria-busy="true" aria-label="Loading dashboard">
      {/* Welcome hero + stat cards */}
      <div className="rounded-4xl border bg-card p-5 sm:p-6">
        <Skeleton className="mb-5 h-8 w-64 rounded-lg" />
        <div className="grid grid-cols-2 gap-3 lg:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Main grid: two symmetric columns, three cards each */}
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <div className="space-y-4 lg:space-y-5">
          <Skeleton className="h-80 w-full rounded-4xl" />
          <Skeleton className="h-56 w-full rounded-4xl" />
          <Skeleton className="h-64 w-full rounded-4xl" />
        </div>
        <div className="space-y-4 lg:space-y-5">
          <Skeleton className="h-105 w-full rounded-4xl" />
          <Skeleton className="h-64 w-full rounded-4xl" />
          <Skeleton className="h-64 w-full rounded-4xl" />
        </div>
      </div>
    </div>
  );
}

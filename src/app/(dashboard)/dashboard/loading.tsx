import { Skeleton } from '@/components/ui/skeleton';

/** Route-level loading state for the dashboard, mirroring the page layout. */
export default function DashboardLoading() {
  return (
    <div className="space-y-5 lg:space-y-6" aria-busy="true" aria-label="Loading dashboard">
      {/* Hero panel */}
      <Skeleton className="h-44 w-full rounded-2xl sm:h-48" />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-17 rounded-2xl" />
        ))}
      </div>

      {/* Performance overview */}
      <Skeleton className="h-72 w-full rounded-2xl" />

      {/* Main grid */}
      <div className="grid items-start gap-4 lg:grid-cols-5 lg:gap-6">
        <div className="space-y-4 lg:col-span-3 lg:space-y-5">
          <Skeleton className="h-105 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
        <div className="space-y-4 lg:col-span-2 lg:space-y-5">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

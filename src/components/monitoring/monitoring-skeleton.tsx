import { Skeleton } from '@/components/ui/skeleton';

/** Loading placeholder for the Monitoring list and detail pages. */
export function MonitoringSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading monitoring data">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-12 w-full rounded-lg" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-96 w-full rounded-lg" />
    </div>
  );
}

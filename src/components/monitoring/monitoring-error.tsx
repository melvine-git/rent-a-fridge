'use client';

import { useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';
import { EmptyState } from '@/components/app/empty-state';
import { Button } from '@/components/ui/button';

/** Shared error boundary body for the Monitoring routes. */
export function MonitoringError({ error, retry, what }: { error: Error & { digest?: string }; retry: () => void; what: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="surface">
      <EmptyState
        icon={TriangleAlert}
        title={`Couldn't load ${what}`}
        description="Something went wrong while reading monitoring data. Try again in a moment."
        action={<Button onClick={() => retry()}>Try again</Button>}
      />
    </div>
  );
}

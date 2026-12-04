import Link from 'next/link';
import { Activity } from 'lucide-react';
import { EmptyState } from '@/components/app/empty-state';

export default function SensorNotFound() {
  return (
    <div className="surface">
      <EmptyState
        icon={Activity}
        title="Sensor not found"
        description="This sensor doesn't exist or you don't have access to it."
        action={
          <Link href="/sensors" className="inline-flex h-9 items-center rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted">
            Back to sensors
          </Link>
        }
      />
    </div>
  );
}

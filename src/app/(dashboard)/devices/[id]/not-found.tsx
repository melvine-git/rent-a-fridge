import Link from 'next/link';
import { Cpu } from 'lucide-react';
import { EmptyState } from '@/components/app/empty-state';

export default function DeviceNotFound() {
  return (
    <div className="surface">
      <EmptyState
        icon={Cpu}
        title="Device not found"
        description="This device doesn't exist or you don't have access to it."
        action={
          <Link href="/devices" className="inline-flex h-9 items-center rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted">
            Back to devices
          </Link>
        }
      />
    </div>
  );
}

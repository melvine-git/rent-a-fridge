'use client';

import { MonitoringError } from '@/components/monitoring/monitoring-error';

export default function DevicesError(props: { error: Error & { digest?: string }; retry: () => void }) {
  return <MonitoringError {...props} what="devices" />;
}

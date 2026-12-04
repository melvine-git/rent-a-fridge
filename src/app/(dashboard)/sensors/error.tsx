'use client';

import { MonitoringError } from '@/components/monitoring/monitoring-error';

export default function SensorsError(props: { error: Error & { digest?: string }; retry: () => void }) {
  return <MonitoringError {...props} what="sensors" />;
}

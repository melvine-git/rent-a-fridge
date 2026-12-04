import { FlaskConical } from 'lucide-react';
import { Pill } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';
import { SENSOR_STATUS_META, formatDateTime, tagMeta, type SensorStatus } from '@/lib/whysor-display';

/** Shown on every Monitoring page until the Whysor integration replaces the mock source. */
export function DemoDataNotice({ snapshot }: { snapshot: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-sky-200 bg-sky-50/70 px-4 py-3 shadow-(--shadow-xs) dark:border-sky-400/30 dark:bg-sky-500/15" role="note">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-sky-600 dark:text-sky-400" />
      <p className="text-sm text-sky-800/80 dark:text-sky-400">
        <span className="font-semibold text-sky-900 dark:text-sky-300">Demo data.</span> Mock Whysor records frozen at {formatDateTime(snapshot)} UTC — not
        connected to live devices, and readings are not real-time.
      </p>
    </div>
  );
}

export function SensorStatusPill({ status, className }: { status: SensorStatus; className?: string }) {
  const meta = SENSOR_STATUS_META[status];
  return (
    <span title={meta.hint} className="inline-flex">
      <Pill tone={meta.tone} showDot className={className}>
        {meta.label}
      </Pill>
    </span>
  );
}

export function DeviceStatusPill({ active }: { active: boolean }) {
  return (
    <Pill tone={active ? 'success' : 'neutral'} showDot>
      {active ? 'Active' : 'Inactive'}
    </Pill>
  );
}

export function SensorIcon({ tag, className }: { tag: string; className?: string }) {
  const Icon = tagMeta(tag).icon;
  return (
    <span
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 ring-1 ring-blue-600/20 ring-inset dark:text-blue-400 dark:ring-blue-400/25',
        className
      )}
    >
      <Icon className="size-4" strokeWidth={2.2} />
    </span>
  );
}

/** Small neutral tag chip, e.g. "Virtual", "Forecast". */
export function MetaChip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground', className)}>
      {children}
    </span>
  );
}

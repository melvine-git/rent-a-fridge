import { FlaskConical } from 'lucide-react';
import { Pill } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';
import { SENSOR_STATUS_META, formatDateTime, tagMeta, type SensorStatus } from '@/lib/whysor-display';

/** Shown on every Monitoring page until the Whysor integration replaces the mock source. */
export function DemoDataNotice({ snapshot }: { snapshot: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-smoke/25 bg-graphite/8 px-4 py-3 shadow-(--shadow-xs) dark:border-smoke/40 dark:bg-graphite/15" role="note">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-graphite dark:text-ash" />
      <p className="text-sm text-ink/80 dark:text-ash">
        <span className="font-semibold text-ink dark:text-silver">Demo data.</span> Mock Whysor records frozen at {formatDateTime(snapshot)} UTC — not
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
        'flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--brand-red)/10 text-(--brand-red) ring-1 ring-(--brand-red)/25 ring-inset dark:text-(--brand-red) dark:ring-(--brand-red)/35',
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

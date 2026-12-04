'use client';

import { useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CalendarRange, LineChart, TriangleAlert } from 'lucide-react';
import { Panel } from '@/components/app/panel';
import { EmptyState } from '@/components/app/empty-state';
import { StatStrip } from '@/components/app/detail';
import { SegmentedControl } from '@/components/app/segmented-control';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MeasurementChart, type ChartPoint } from '@/components/monitoring/measurement-chart';
import { HISTORY_RANGES, formatDateTime, formatReading, type HistoryRange } from '@/lib/whysor-display';
import { cn } from '@/lib/utils';

export interface HistoryStats {
  min: ChartPoint;
  max: ChartPoint;
  avg: number;
  count: number;
}

interface Props {
  tag: string;
  range: HistoryRange;
  customFrom: string;
  customTo: string;
  /** Earliest/latest days with data, YYYY-MM-DD — bounds for the custom date inputs */
  bounds: { min: string; max: string } | null;
  window: { from: string; to: string } | null;
  rangeError: string | null;
  stats: HistoryStats | null;
  chart: ChartPoint[];
  rows: ChartPoint[];
  totalInRange: number;
}

export function SensorHistory({ tag, range, customFrom, customTo, bounds, window: win, rangeError, stats, chart, rows, totalInRange }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<HistoryRange>(range);
  const [from, setFrom] = useState(customFrom);
  const [to, setTo] = useState(customTo);

  const navigate = (params: Record<string, string>) =>
    startTransition(() => router.push(`${pathname}?${new URLSearchParams(params)}`, { scroll: false }));

  const pick = (value: HistoryRange) => {
    setSelected(value);
    if (value !== 'custom') navigate({ range: value });
  };

  const localError = selected === 'custom' && from && to && from > to ? 'Start date must be on or before the end date.' : null;
  const rangeLabel = HISTORY_RANGES.find((r) => r.value === range)?.label;

  return (
    <Panel
      title="Historical measurements"
      description={
        range === 'custom' || !win ? 'Times shown in UTC' : `${rangeLabel} up to the latest reading · times shown in UTC`
      }
    >
      <div className="space-y-3 border-b px-4 py-3">
        <SegmentedControl
          ariaLabel="Time range"
          value={selected}
          onChange={pick}
          options={HISTORY_RANGES.map((r) => ({ value: r.value, label: r.label }))}
          className="max-w-full overflow-x-auto"
        />
        {selected === 'custom' && (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!localError && from && to) navigate({ range: 'custom', from, to });
            }}
          >
            <label className="space-y-1">
              <span className="block text-xs font-medium text-muted-foreground">From</span>
              <Input type="date" value={from} min={bounds?.min} max={bounds?.max} onChange={(e) => setFrom(e.target.value)} className="h-9 w-40" required />
            </label>
            <label className="space-y-1">
              <span className="block text-xs font-medium text-muted-foreground">To</span>
              <Input type="date" value={to} min={bounds?.min} max={bounds?.max} onChange={(e) => setTo(e.target.value)} className="h-9 w-40" required />
            </label>
            <Button type="submit" className="h-9 gap-1.5 px-3" disabled={!!localError || !from || !to || pending}>
              <CalendarRange /> Apply
            </Button>
            {localError && <p className="w-full text-xs text-destructive">{localError}</p>}
          </form>
        )}
      </div>

      <div className={cn('transition-opacity', pending && 'pointer-events-none opacity-50')} aria-busy={pending}>
        {rangeError ? (
          <EmptyState icon={TriangleAlert} title="Invalid date range" description={rangeError} />
        ) : !win ? (
          <EmptyState icon={LineChart} title="No measurements yet" description="This sensor hasn't reported any readings." />
        ) : !stats ? (
          <EmptyState icon={LineChart} title="No readings in this range" description="Choose a wider time range or different dates." />
        ) : (
          <div className="space-y-4 p-4">
            <StatStrip
              items={[
                { label: 'Minimum', value: formatReading(stats.min.v, tag), sub: `${formatDateTime(stats.min.t)}` },
                { label: 'Maximum', value: formatReading(stats.max.v, tag), sub: `${formatDateTime(stats.max.t)}` },
                { label: 'Average', value: formatReading(stats.avg, tag), sub: 'Mean of all readings' },
                { label: 'Readings', value: stats.count.toLocaleString('en-GB'), sub: `${formatDateTime(win.from)} – ${formatDateTime(win.to)}` },
              ]}
            />
            <MeasurementChart points={chart} tag={tag} from={win.from} to={win.to} />
            {chart.length < totalInRange && (
              <p className="text-[11px] text-muted-foreground">
                Chart downsampled to {chart.length} of {totalInRange.toLocaleString('en-GB')} readings (LTTB). Statistics use every reading.
              </p>
            )}

            <div className="overflow-hidden rounded-lg border">
              <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-2">
                <span className="text-xs font-semibold text-foreground">Readings</span>
                <span className="text-xs text-muted-foreground">
                  Latest {rows.length} of {totalInRange.toLocaleString('en-GB')} in range
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-3 text-xs text-muted-foreground">Measured (UTC)</TableHead>
                      <TableHead className="text-right text-xs text-muted-foreground">Value</TableHead>
                      <TableHead className="pr-3 text-right text-xs text-muted-foreground">Change</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((r, i) => {
                      const prev = rows[i + 1];
                      const delta = prev ? r.v - prev.v : null;
                      return (
                        <TableRow key={r.t}>
                          <TableCell className="pl-3 text-muted-foreground">{formatDateTime(r.t)}</TableCell>
                          <TableCell className="tabular text-right font-medium">{formatReading(r.v, tag)}</TableCell>
                          <TableCell className="tabular pr-3 text-right text-xs text-muted-foreground">
                            {delta === null ? '—' : `${delta > 0 ? '+' : delta < 0 ? '−' : '±'}${formatReading(Math.abs(delta), tag)}`}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}

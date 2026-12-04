import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDownRight, ArrowRight, ArrowUpRight, LineChart, Minus } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Panel } from '@/components/app/panel';
import { EmptyState } from '@/components/app/empty-state';
import { DetailItem, DetailList } from '@/components/app/detail';
import { DemoDataNotice, DeviceStatusPill, MetaChip, SensorIcon, SensorStatusPill } from '@/components/monitoring/monitoring-ui';
import { getDataSnapshotTime, getDeviceById, getLatestMeasurements, getSensorById, getSensorMeasurements } from '@/lib/whysor';
import {
  HISTORY_RANGES,
  formatAge,
  formatDateTime,
  formatReading,
  sensorDisplayName,
  sensorStatus,
  tagMeta,
  type HistoryRange,
} from '@/lib/whysor-display';
import { SensorHistory, type HistoryStats } from './sensor-history';

export const dynamic = 'force-dynamic';

const CHART_SAMPLES = 240;
const TABLE_ROWS = 50;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

type Search = Partial<Record<'range' | 'from' | 'to', string>>;

function JsonBlock({ value }: { value: unknown }) {
  const empty = value == null || (Array.isArray(value) ? value.length === 0 : typeof value === 'object' && Object.keys(value).length === 0);
  if (empty) return <p className="p-4 text-sm text-muted-foreground">None recorded.</p>;
  return <pre className="scrollbar-thin overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground">{JSON.stringify(value, null, 2)}</pre>;
}

export default async function SensorDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Search> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const sensor = await getSensorById(decodeURIComponent(id));
  if (!sensor) notFound();

  const [device, snapshot, latestMap, firstArr] = await Promise.all([
    getDeviceById(sensor.deviceId),
    getDataSnapshotTime(),
    getLatestMeasurements([sensor.id], 2),
    getSensorMeasurements(sensor.id, { order: 'datetimeMeasure ASC', limit: 1 }),
  ]);
  const [latest, previous] = latestMap[sensor.id] ?? [];
  const first = firstArr[0];
  const meta = tagMeta(sensor.tag);
  const name = sensorDisplayName(sensor);
  const status = sensorStatus(latest, snapshot);

  // --- Resolve the history window. Presets end at the latest reading (the data is a frozen snapshot).
  const range: HistoryRange = HISTORY_RANGES.find((r) => r.value === sp.range)?.value ?? '24h';
  const lastDay = latest?.datetimeMeasure.slice(0, 10) ?? '';
  const customFrom = sp.from && DAY_RE.test(sp.from) ? sp.from : latest ? new Date(Date.parse(latest.datetimeMeasure) - 6 * 86_400_000).toISOString().slice(0, 10) : '';
  const customTo = sp.to && DAY_RE.test(sp.to) ? sp.to : lastDay;
  let window: { from: string; to: string } | null = null;
  let rangeError: string | null = null;
  if (latest) {
    if (range === 'custom') {
      if (!sp.from || !sp.to || !DAY_RE.test(sp.from) || !DAY_RE.test(sp.to) || Number.isNaN(Date.parse(sp.from)) || Number.isNaN(Date.parse(sp.to))) {
        rangeError = 'Choose a valid start and end date.';
      } else if (sp.from > sp.to) {
        rangeError = 'Start date must be on or before the end date.';
      } else {
        window = { from: `${sp.from}T00:00:00.000Z`, to: `${sp.to}T23:59:59.999Z` };
      }
    } else {
      const ms = HISTORY_RANGES.find((r) => r.value === range)!.ms!;
      window = { from: new Date(Date.parse(latest.datetimeMeasure) - ms).toISOString(), to: latest.datetimeMeasure };
    }
  }

  const where = window ? { datetimeMeasure: { between: [window.from, window.to] as [string, string] } } : undefined;
  const [raw, sampled] = where
    ? await Promise.all([
        getSensorMeasurements(sensor.id, { where, order: 'datetimeMeasure ASC' }),
        getSensorMeasurements(sensor.id, { where, order: 'datetimeMeasure ASC', decimate: { method: 'lttb', samples: CHART_SAMPLES } }),
      ])
    : [[], []];

  let stats: HistoryStats | null = null;
  if (raw.length) {
    let min = raw[0];
    let max = raw[0];
    let sum = 0;
    for (const m of raw) {
      if (m.value < min.value) min = m;
      if (m.value > max.value) max = m;
      sum += m.value;
    }
    stats = { min: { t: min.datetimeMeasure, v: min.value }, max: { t: max.datetimeMeasure, v: max.value }, avg: sum / raw.length, count: raw.length };
  }
  const delta = latest && previous ? latest.value - previous.value : null;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Sensors', href: '/sensors' }, { label: name }]}
        title={name}
        meta={<SensorStatusPill status={status} />}
        description={sensor.description || undefined}
        actions={
          device && (
            <Link href={`/devices/${device.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted">
              View device <ArrowRight className="size-4" />
            </Link>
          )
        }
      />
      <DemoDataNotice snapshot={snapshot} />

      <div className="grid items-start gap-4 lg:grid-cols-3 lg:gap-6">
        <Panel title="Latest reading">
          {latest ? (
            <div className="space-y-4 p-4">
              <div className="flex items-center gap-3">
                <SensorIcon tag={sensor.tag} className="size-10" />
                <div className="min-w-0">
                  <div className="tabular text-3xl font-semibold tracking-tight text-foreground">{formatReading(latest.value, sensor.tag)}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatDateTime(latest.datetimeMeasure)} UTC · {formatAge(latest.datetimeMeasure, snapshot)}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2 text-sm">
                <span className="text-muted-foreground">Previous</span>
                {previous ? (
                  <span className="flex items-center gap-2">
                    <span className="tabular font-medium text-foreground">{formatReading(previous.value, sensor.tag)}</span>
                    {delta !== null && (
                      <span className="tabular inline-flex items-center gap-0.5 text-xs text-muted-foreground" title={`${formatDateTime(previous.datetimeMeasure)} UTC`}>
                        {delta > 0 ? <ArrowUpRight className="size-3.5" /> : delta < 0 ? <ArrowDownRight className="size-3.5" /> : <Minus className="size-3.5" />}
                        {formatReading(Math.abs(delta), sensor.tag)}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </div>
              {!meta.known && <p className="text-xs text-muted-foreground">No unit is configured for the “{sensor.tag}” sensor type, so raw values are shown.</p>}
            </div>
          ) : (
            <EmptyState compact icon={LineChart} title="No readings yet" description="This sensor hasn't reported any measurements." />
          )}
        </Panel>

        <Panel title="Sensor information" className="lg:col-span-2">
          <DetailList cols={2}>
            <DetailItem label="Sensor ID">
              <span className="font-mono text-xs">{sensor.id}</span>
            </DetailItem>
            <DetailItem label="Type (tag)">
              {meta.label} <span className="font-mono text-xs text-muted-foreground">({sensor.tag})</span>
            </DetailItem>
            <DetailItem label="Associated device">
              {device ? (
                <span className="flex flex-wrap items-center gap-2">
                  <Link href={`/devices/${device.id}`} className="font-medium hover:underline">
                    {device.name}
                  </Link>
                  <DeviceStatusPill active={device.active} />
                </span>
              ) : (
                <span className="font-mono text-xs">{sensor.deviceId}</span>
              )}
            </DetailItem>
            <DetailItem label="Kind">{sensor.virtual ? <MetaChip>Virtual</MetaChip> : 'Physical'}</DetailItem>
            <DetailItem label="Forecast">{sensor.hasForecast ? 'Available' : 'Not available'}</DetailItem>
            <DetailItem label="Unit">{meta.unit ?? <span className="text-muted-foreground">Not specified</span>}</DetailItem>
            <DetailItem label="Created">{formatDateTime(sensor.created)} UTC</DetailItem>
            <DetailItem label="Modified">{formatDateTime(sensor.modified)} UTC</DetailItem>
            <DetailItem label="Data available">
              {first && latest ? `${formatDateTime(first.datetimeMeasure)} – ${formatDateTime(latest.datetimeMeasure)}` : <span className="text-muted-foreground">No measurements</span>}
            </DetailItem>
            <DetailItem label="Description">{sensor.description || <span className="text-muted-foreground">No description</span>}</DetailItem>
          </DetailList>
        </Panel>
      </div>

      <SensorHistory
        key={`${range}-${sp.from ?? ''}-${sp.to ?? ''}`}
        tag={sensor.tag}
        range={range}
        customFrom={customFrom}
        customTo={customTo}
        bounds={first && latest ? { min: first.datetimeMeasure.slice(0, 10), max: lastDay } : null}
        window={window}
        rangeError={rangeError}
        stats={stats}
        chart={sampled.map((m) => ({ t: m.datetimeMeasure, v: m.value }))}
        rows={raw.slice(-TABLE_ROWS).reverse().map((m) => ({ t: m.datetimeMeasure, v: m.value }))}
        totalInRange={raw.length}
      />

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Panel title="Additional information">
          <JsonBlock value={sensor.additionalInfo} />
        </Panel>
        <Panel title="Calibrations" count={sensor.calibrations.length}>
          <JsonBlock value={sensor.calibrations} />
        </Panel>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, ChevronRight, Search } from 'lucide-react';
import { Panel } from '@/components/app/panel';
import { EmptyState } from '@/components/app/empty-state';
import { SegmentedControl } from '@/components/app/segmented-control';
import { selectClass } from '@/components/app/field';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MetaChip, SensorIcon, SensorStatusPill } from '@/components/monitoring/monitoring-ui';
import { formatAge, formatDateTime, formatReading, sensorDisplayName, tagMeta, type SensorStatus } from '@/lib/whysor-display';
import { cn } from '@/lib/utils';
import type { SensorMeasurement, WhysorSensor } from '@/types/whysor';

export interface SensorRow {
  sensor: WhysorSensor;
  deviceName: string;
  deviceActive: boolean;
  reading: SensorMeasurement | null;
  status: SensorStatus;
}

export interface SensorFilters {
  q: string;
  device: string;
  tag: string;
  kind: 'all' | 'physical' | 'virtual';
  forecast: 'all' | 'yes' | 'no';
}

const DEFAULTS: SensorFilters = { q: '', device: 'all', tag: 'all', kind: 'all', forecast: 'all' };

interface Props {
  rows: SensorRow[];
  tags: string[];
  devices: { id: string; name: string }[];
  snapshot: string;
  initial: SensorFilters;
}

export function SensorsView({ rows, tags, devices, snapshot, initial }: Props) {
  const router = useRouter();
  const [f, setF] = useState<SensorFilters>(initial);
  const set = <K extends keyof SensorFilters>(key: K, value: SensorFilters[K]) => setF((prev) => ({ ...prev, [key]: value }));

  // Keep the URL in sync so filtered views (e.g. "sensors of device X") are shareable
  useEffect(() => {
    const params = new URLSearchParams();
    (Object.keys(f) as (keyof SensorFilters)[]).forEach((k) => {
      if (f[k] !== DEFAULTS[k]) params.set(k, f[k]);
    });
    const qs = params.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [f]);

  const filtered = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    return rows.filter(({ sensor: s, deviceName }) => {
      if (f.device !== 'all' && s.deviceId !== f.device) return false;
      if (f.tag !== 'all' && s.tag !== f.tag) return false;
      if (f.kind !== 'all' && s.virtual !== (f.kind === 'virtual')) return false;
      if (f.forecast !== 'all' && s.hasForecast !== (f.forecast === 'yes')) return false;
      if (!q) return true;
      return [sensorDisplayName(s), s.id, s.tag, deviceName, s.deviceId].some((v) => v.toLowerCase().includes(q));
    });
  }, [rows, f]);

  const isFiltered = (Object.keys(f) as (keyof SensorFilters)[]).some((k) => f[k] !== DEFAULTS[k]);
  const virtualCount = rows.filter((r) => r.sensor.virtual).length;

  return (
    <Panel title="All sensors" count={filtered.length}>
      <div className="flex flex-col gap-2 border-b px-4 py-3 xl:flex-row xl:items-center">
        <div className="relative w-full xl:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={f.q} onChange={(e) => set('q', e.target.value)} placeholder="Search sensor, ID or device…" className="h-9 pl-9" aria-label="Search sensors" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center xl:ml-auto">
          <select value={f.tag} onChange={(e) => set('tag', e.target.value)} className={cn(selectClass, 'sm:w-auto')} aria-label="Sensor type">
            <option value="all">All types</option>
            {tags.map((t) => (
              <option key={t} value={t}>
                {tagMeta(t).label}
              </option>
            ))}
          </select>
          <select value={f.device} onChange={(e) => set('device', e.target.value)} className={cn(selectClass, 'sm:w-auto')} aria-label="Associated device">
            <option value="all">All devices</option>
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select value={f.forecast} onChange={(e) => set('forecast', e.target.value as SensorFilters['forecast'])} className={cn(selectClass, 'sm:w-auto')} aria-label="Forecast availability">
            <option value="all">Any forecast</option>
            <option value="yes">Forecast available</option>
            <option value="no">No forecast</option>
          </select>
          <SegmentedControl
            ariaLabel="Physical or virtual"
            value={f.kind}
            onChange={(v) => set('kind', v)}
            options={[
              { value: 'all', label: 'All' },
              { value: 'physical', label: 'Physical', count: rows.length - virtualCount },
              { value: 'virtual', label: 'Virtual', count: virtualCount },
            ]}
          />
          {isFiltered && (
            <Button variant="ghost" onClick={() => setF(DEFAULTS)} className="h-9">
              Clear
            </Button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Activity}
          title={rows.length ? 'No sensors match your filters' : 'No sensors registered'}
          description={rows.length ? 'Try a different search term or remove a filter.' : 'Sensors registered in Whysor will appear here.'}
          action={rows.length ? <Button variant="outline" onClick={() => setF(DEFAULTS)}>Clear filters</Button> : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <Table className="hidden lg:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4 text-xs text-muted-foreground">Sensor</TableHead>
                <TableHead className="text-xs text-muted-foreground">Sensor ID</TableHead>
                <TableHead className="text-xs text-muted-foreground">Type</TableHead>
                <TableHead className="text-xs text-muted-foreground">Device</TableHead>
                <TableHead className="text-right text-xs text-muted-foreground">Latest reading</TableHead>
                <TableHead className="text-xs text-muted-foreground">Last measurement</TableHead>
                <TableHead className="text-xs text-muted-foreground">Status</TableHead>
                <TableHead className="text-xs text-muted-foreground">Forecast</TableHead>
                <TableHead className="pr-4 text-xs text-muted-foreground">Kind</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(({ sensor: s, deviceName, deviceActive, reading, status }) => (
                <TableRow key={s.id} className="cursor-pointer" onClick={() => router.push(`/sensors/${s.id}`)}>
                  <TableCell className="py-3 pl-4">
                    <div className="flex items-center gap-2.5">
                      <SensorIcon tag={s.tag} className="size-7" />
                      <Link href={`/sensors/${s.id}`} className="font-medium text-foreground outline-none hover:underline focus-visible:underline" onClick={(e) => e.stopPropagation()}>
                        {sensorDisplayName(s)}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{s.id}</TableCell>
                  <TableCell className="text-muted-foreground">{tagMeta(s.tag).label}</TableCell>
                  <TableCell>
                    <Link href={`/devices/${s.deviceId}`} onClick={(e) => e.stopPropagation()} className="text-foreground hover:underline">
                      {deviceName}
                    </Link>
                    {!deviceActive && <span className="ml-1.5 text-xs text-muted-foreground">(inactive)</span>}
                  </TableCell>
                  <TableCell className="tabular text-right font-semibold">{reading ? formatReading(reading.value, s.tag) : '—'}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {reading ? (
                      <span title={formatAge(reading.datetimeMeasure, snapshot)}>{formatDateTime(reading.datetimeMeasure)}</span>
                    ) : (
                      'Never'
                    )}
                  </TableCell>
                  <TableCell>
                    <SensorStatusPill status={status} />
                  </TableCell>
                  <TableCell className={s.hasForecast ? 'font-medium text-green-700 dark:text-green-400' : 'text-muted-foreground'}>{s.hasForecast ? 'Available' : '—'}</TableCell>
                  <TableCell className="pr-4">{s.virtual ? <MetaChip>Virtual</MetaChip> : <span className="text-muted-foreground">Physical</span>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Mobile / tablet list */}
          <ul className="divide-y lg:hidden">
            {filtered.map(({ sensor: s, deviceName, reading, status }) => (
              <li key={s.id} className="flex items-start gap-3 px-4 py-3.5">
                <SensorIcon tag={s.tag} />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/sensors/${s.id}`} className="truncate font-medium text-foreground hover:underline">
                      {sensorDisplayName(s)}
                    </Link>
                    <span className="tabular shrink-0 text-sm font-semibold">{reading ? formatReading(reading.value, s.tag) : '—'}</span>
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {tagMeta(s.tag).label} · <span className="font-mono">{s.id}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <Link href={`/devices/${s.deviceId}`} className="text-foreground hover:underline">
                      {deviceName}
                    </Link>
                    <span>{reading ? formatAge(reading.datetimeMeasure, snapshot) : 'No readings'}</span>
                    <SensorStatusPill status={status} />
                    {s.virtual && <MetaChip>Virtual</MetaChip>}
                    {s.hasForecast && <MetaChip>Forecast</MetaChip>}
                  </div>
                </div>
                <Link href={`/sensors/${s.id}`} aria-label={`Open ${sensorDisplayName(s)}`} className="mt-1 shrink-0 text-muted-foreground">
                  <ChevronRight className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}

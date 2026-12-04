'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Cpu, MapPin, Search } from 'lucide-react';
import { Panel } from '@/components/app/panel';
import { EmptyState } from '@/components/app/empty-state';
import { SegmentedControl } from '@/components/app/segmented-control';
import { selectClass } from '@/components/app/field';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DeviceStatusPill } from '@/components/monitoring/monitoring-ui';
import { formatCoords, formatDateUTC } from '@/lib/whysor-display';
import { cn } from '@/lib/utils';
import type { WhysorDevice } from '@/types/whysor';

export interface DeviceRow {
  device: WhysorDevice;
  sensorCount: number;
}

type StatusFilter = 'all' | 'active' | 'inactive';
type SortKey = 'name' | 'modified' | 'sensors';

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'modified', label: 'Recently modified' },
  { value: 'sensors', label: 'Most sensors' },
];

export function DevicesView({ rows }: { rows: DeviceRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortKey>('name');

  const activeCount = rows.filter((r) => r.device.active).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = rows.filter(({ device: d }) => {
      if (status === 'active' && !d.active) return false;
      if (status === 'inactive' && d.active) return false;
      if (!q) return true;
      return [d.name, d.id, d.additionalId, d.externalId, d.externalDomain].some((v) => v.toLowerCase().includes(q));
    });
    return out.sort((a, b) => {
      if (sort === 'modified') return b.device.modified.localeCompare(a.device.modified);
      if (sort === 'sensors') return b.sensorCount - a.sensorCount || a.device.name.localeCompare(b.device.name);
      return a.device.name.localeCompare(b.device.name);
    });
  }, [rows, query, status, sort]);

  const clear = () => {
    setQuery('');
    setStatus('all');
  };

  return (
    <Panel title="All devices" count={filtered.length}>
      <div className="flex flex-col gap-2 border-b px-4 py-3 lg:flex-row lg:items-center">
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, ID or domain…" className="h-9 pl-9" aria-label="Search devices" />
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <SegmentedControl
            ariaLabel="Device status"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'All', count: rows.length },
              { value: 'active', label: 'Active', count: activeCount },
              { value: 'inactive', label: 'Inactive', count: rows.length - activeCount },
            ]}
          />
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={cn(selectClass, 'w-auto')} aria-label="Sort devices">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title={rows.length ? 'No devices match your filters' : 'No devices registered'}
          description={rows.length ? 'Try a different search term or status.' : 'Devices registered in Whysor will appear here.'}
          action={rows.length ? <Button variant="outline" onClick={clear}>Clear filters</Button> : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4 text-xs text-muted-foreground">Device</TableHead>
                <TableHead className="text-xs text-muted-foreground">Additional ID</TableHead>
                <TableHead className="text-xs text-muted-foreground">Status</TableHead>
                <TableHead className="text-right text-xs text-muted-foreground flex items-center justify-center">Sensors</TableHead>
                <TableHead className="text-xs text-muted-foreground">Domain</TableHead>
                <TableHead className="text-xs text-muted-foreground">Location</TableHead>
                <TableHead className="text-xs text-muted-foreground">Modified</TableHead>
                <TableHead className="w-8" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(({ device: d, sensorCount }) => (
                <TableRow key={d.id} className="cursor-pointer" onClick={() => router.push(`/devices/${d.id}`)}>
                  <TableCell className="py-3 pl-4">
                    <Link href={`/devices/${d.id}`} className="font-medium text-foreground outline-none hover:underline focus-visible:underline" onClick={(e) => e.stopPropagation()}>
                      {d.name}
                    </Link>
                    <div className="font-mono text-xs text-muted-foreground">{d.id}</div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{d.additionalId || '—'}</TableCell>
                  <TableCell>
                    <DeviceStatusPill active={d.active} />
                  </TableCell>
                  <TableCell className="tabular font-medium text-center">{sensorCount}</TableCell>
                  <TableCell className="text-muted-foreground">{d.externalDomain}</TableCell>
                  <TableCell className="tabular text-xs text-muted-foreground">{formatCoords(d.additionalInfo.location) ?? '—'}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDateUTC(d.modified)}</TableCell>
                  <TableCell className="pr-4">
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Mobile list */}
          <ul className="divide-y md:hidden">
            {filtered.map(({ device: d, sensorCount }) => {
              const coords = formatCoords(d.additionalInfo.location);
              return (
                <li key={d.id}>
                  <Link href={`/devices/${d.id}`} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-muted/50">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium text-foreground">{d.name}</span>
                        <DeviceStatusPill active={d.active} />
                      </div>
                      <div className="font-mono text-xs text-muted-foreground">
                        {d.id} · #{d.additionalId}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                        <span>
                          {sensorCount} {sensorCount === 1 ? 'sensor' : 'sensors'}
                        </span>
                        <span>{d.externalDomain}</span>
                        {coords && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3" /> {coords}
                          </span>
                        )}
                        <span>Modified {formatDateUTC(d.modified)}</span>
                      </div>
                    </div>
                    <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Panel>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Activity, ArrowRight, ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Panel } from '@/components/app/panel';
import { EmptyState } from '@/components/app/empty-state';
import { DetailItem, DetailList, StatStrip } from '@/components/app/detail';
import { DemoDataNotice, DeviceStatusPill, MetaChip, SensorIcon, SensorStatusPill } from '@/components/monitoring/monitoring-ui';
import { getDataSnapshotTime, getDeviceById, getLatestMeasurements, getSensorsByDeviceId } from '@/lib/whysor';
import { formatAge, formatCoords, formatDateTime, formatReading, sensorDisplayName, sensorStatus, tagMeta } from '@/lib/whysor-display';

export const dynamic = 'force-dynamic';

export default async function DeviceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const device = await getDeviceById(decodeURIComponent(id));
  if (!device) notFound();

  const [sensors, snapshot] = await Promise.all([getSensorsByDeviceId(device.id), getDataSnapshotTime()]);
  const latest = await getLatestMeasurements(sensors.map((s) => s.id));
  const rows = sensors.map((s) => {
    const reading = latest[s.id]?.[0] ?? null;
    return { sensor: s, reading, status: sensorStatus(reading, snapshot) };
  });
  const reporting = rows.filter((r) => r.status === 'reporting').length;
  const coords = formatCoords(device.additionalInfo.location);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Devices', href: '/devices' }, { label: device.name }]}
        title={device.name}
        meta={<DeviceStatusPill active={device.active} />}
        description={device.description || undefined}
        actions={
          sensors.length > 0 && (
            <Link
              href={`/sensors?device=${encodeURIComponent(device.id)}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-medium text-(--brand-red) transition-colors hover:bg-muted"
            >
              View in sensors list <ArrowRight className="size-4" />
            </Link>
          )
        }
      />
      <DemoDataNotice snapshot={snapshot} />

      <StatStrip
        items={[
          { label: 'Sensors', value: sensors.length },
          { label: 'Reporting', value: `${reporting} of ${sensors.length}`, sub: 'As of the data snapshot' },
          { label: 'External domain', value: device.externalDomain },
          { label: 'Last modified', value: formatDateTime(device.modified), sub: 'UTC' },
        ]}
      />

      <div className="grid items-start gap-4 lg:grid-cols-3 lg:gap-6">
        <Panel title="Associated sensors" count={sensors.length} className="lg:col-span-2">
          {rows.length === 0 ? (
            <EmptyState icon={Activity} title="No sensors on this device" description="Sensors linked to this device in Whysor will appear here." />
          ) : (
            <ul className="divide-y">
              {rows.map(({ sensor: s, reading, status }) => (
                <li key={s.id}>
                  <Link href={`/sensors/${s.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50">
                    <SensorIcon tag={s.tag} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-medium text-foreground">{sensorDisplayName(s)}</span>
                        {s.virtual && <MetaChip>Virtual</MetaChip>}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {tagMeta(s.tag).label} · <span className="font-mono">{s.id}</span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="tabular text-sm font-semibold text-foreground">{reading ? formatReading(reading.value, s.tag) : '—'}</div>
                      <div className="text-xs text-muted-foreground" title={reading ? `${formatDateTime(reading.datetimeMeasure)} UTC` : undefined}>
                        {reading ? formatAge(reading.datetimeMeasure, snapshot) : 'No readings'}
                      </div>
                    </div>
                    <SensorStatusPill status={status} className="hidden sm:inline-flex" />
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Device information">
          <DetailList>
            <DetailItem label="Device ID">
              <span className="font-mono text-xs">{device.id}</span>
            </DetailItem>
            <DetailItem label="External ID">
              <span className="font-mono text-xs">{device.externalId || '—'}</span>
            </DetailItem>
            <DetailItem label="Additional ID">
              <span className="font-mono text-xs">{device.additionalId || '—'}</span>
            </DetailItem>
            <DetailItem label="External domain">{device.externalDomain || '—'}</DetailItem>
            <DetailItem label="Description">{device.description || <span className="text-muted-foreground">No description</span>}</DetailItem>
            <DetailItem label="Status">
              <DeviceStatusPill active={device.active} />
            </DetailItem>
            <DetailItem label="Deleted">{device.deleted ? 'Yes' : 'No'}</DetailItem>
            <DetailItem label="Organization ID">
              <span className="font-mono text-xs">{device.organizationId}</span>
            </DetailItem>
            <DetailItem label="Location">{coords ? <span className="tabular">{coords}</span> : <span className="text-muted-foreground">Not provided</span>}</DetailItem>
            <DetailItem label="Created">{formatDateTime(device.created)} UTC</DetailItem>
            <DetailItem label="Modified">{formatDateTime(device.modified)} UTC</DetailItem>
          </DetailList>
        </Panel>
      </div>
    </div>
  );
}

import { Activity, Droplets, Sparkles, Thermometer } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { KpiCard } from '@/components/app/kpi-card';
import { DemoDataNotice } from '@/components/monitoring/monitoring-ui';
import { countSensors, getDataSnapshotTime, getDevices, getLatestMeasurements, getSensors } from '@/lib/whysor';
import { sensorStatus } from '@/lib/whysor-display';
import { SensorsView, type SensorFilters, type SensorRow } from './sensors-view';

export const dynamic = 'force-dynamic';

type Search = Partial<Record<'q' | 'device' | 'tag' | 'kind' | 'forecast', string>>;

export default async function SensorsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const [sp, sensors, devices, snapshot, temperature, humidity, virtual] = await Promise.all([
    searchParams,
    getSensors({ order: 'deviceId ASC' }),
    getDevices({ order: 'name ASC' }),
    getDataSnapshotTime(),
    countSensors({ tag: 'temperature' }),
    countSensors({ tag: 'humidity' }),
    countSensors({ virtual: true }),
  ]);
  const latest = await getLatestMeasurements(sensors.map((s) => s.id));

  const deviceById = new Map(devices.map((d) => [d.id, d]));
  const rows: SensorRow[] = sensors.map((sensor) => {
    const reading = latest[sensor.id]?.[0] ?? null;
    const device = deviceById.get(sensor.deviceId);
    return {
      sensor,
      deviceName: device?.name ?? sensor.deviceId,
      deviceActive: device?.active ?? false,
      reading,
      status: sensorStatus(reading, snapshot),
    };
  });
  const tags = [...new Set(sensors.map((s) => s.tag))].sort();

  const initial: SensorFilters = {
    q: sp.q ?? '',
    device: sp.device && deviceById.has(sp.device) ? sp.device : 'all',
    tag: sp.tag && tags.includes(sp.tag) ? sp.tag : 'all',
    kind: sp.kind === 'virtual' || sp.kind === 'physical' ? sp.kind : 'all',
    forecast: sp.forecast === 'yes' || sp.forecast === 'no' ? sp.forecast : 'all',
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Sensors" description="Monitor sensor readings, device associations and measurement history." />
      <DemoDataNotice snapshot={snapshot} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <KpiCard label="Total sensors" value={sensors.length} icon={Activity} tone="info" hint={`${tags.length} sensor types`} />
        <KpiCard label="Temperature" value={temperature} icon={Thermometer} tone="danger" />
        <KpiCard label="Humidity" value={humidity} icon={Droplets} tone="success" />
        <KpiCard label="Virtual" value={virtual} icon={Sparkles} tone="scheduled" hint="Derived from other channels" />
      </div>

      <SensorsView key={JSON.stringify(initial)} rows={rows} tags={tags} devices={devices.map((d) => ({ id: d.id, name: d.name }))} snapshot={snapshot} initial={initial} />
    </div>
  );
}

import { Activity, CircleCheck, Cpu, PowerOff } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { KpiCard } from '@/components/app/kpi-card';
import { DemoDataNotice } from '@/components/monitoring/monitoring-ui';
import { countDevices, getDataSnapshotTime, getDevices, getSensors } from '@/lib/whysor';
import { DevicesView, type DeviceRow } from './devices-view';

export const dynamic = 'force-dynamic';

export default async function DevicesPage() {
  const [devices, sensors, snapshot, total, active] = await Promise.all([
    getDevices({ order: 'name ASC' }),
    getSensors(),
    getDataSnapshotTime(),
    countDevices(),
    countDevices({ active: true }),
  ]);

  const rows: DeviceRow[] = devices.map((device) => ({
    device,
    sensorCount: sensors.filter((s) => s.deviceId === device.id).length,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Devices" description="Monitor and manage connected devices and their associated sensors." />
      <DemoDataNotice snapshot={snapshot} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <KpiCard label="Total devices" value={total} icon={Cpu} tone="info" />
        <KpiCard label="Active" value={active} icon={CircleCheck} tone="success" />
        <KpiCard label="Inactive" value={total - active} icon={PowerOff} tone="neutral" />
        <KpiCard label="Sensors across devices" value={sensors.length} icon={Activity} tone="scheduled" href="/sensors" />
      </div>

      <DevicesView rows={rows} />
    </div>
  );
}

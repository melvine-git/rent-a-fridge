import 'server-only';
import { devices, sensors, measurementsBySensor, MOCK_SNAPSHOT_TIME } from '@/data/whysor';
import type {
  MeasurementFilter,
  SensorMeasurement,
  SensorReadings,
  WhysorDevice,
  WhysorFilter,
  WhysorSensor,
  WhysorWhere,
} from '@/types/whysor';

/**
 * Whysor data access. Every function mirrors a documented Whysor endpoint (noted per function)
 * and currently resolves against local mock data. To go live, swap each body for an HTTP call
 * (`Authorization: <token>` header, no Bearer prefix) — the signatures and return shapes stay the same.
 */

export const WHYSOR_DATA_SOURCE: 'mock' | 'live' = 'mock';

// --- LoopBack-style filter evaluation (mock only — the API does this server-side) ---------

function matchesWhere<T>(row: T, where?: WhysorWhere<T>): boolean {
  if (!where) return true;
  return (Object.keys(where) as (keyof T)[]).every((key) => {
    const cond = where[key];
    if (cond === undefined) return true;
    if (cond !== null && typeof cond === 'object' && 'inq' in cond) return (cond.inq as unknown[]).includes(row[key]);
    return row[key] === cond;
  });
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a ?? '').localeCompare(String(b ?? ''), 'en', { sensitivity: 'base' });
}

function applyFilter<T>(rows: T[], filter: WhysorFilter<T> = {}): T[] {
  let out = rows.filter((r) => matchesWhere(r, filter.where));
  const orders = filter.order ? (Array.isArray(filter.order) ? filter.order : [filter.order]) : [];
  if (orders.length) {
    const parsed = orders.map((o) => {
      const [field, dir] = o.split(' ');
      return { field: field as keyof T, sign: dir === 'DESC' ? -1 : 1 };
    });
    out = [...out].sort((a, b) => {
      for (const { field, sign } of parsed) {
        const c = compare(a[field], b[field]);
        if (c) return c * sign;
      }
      return 0;
    });
  }
  const start = filter.offset ?? 0;
  return out.slice(start, filter.limit !== undefined ? start + filter.limit : undefined);
}

/** Largest-Triangle-Three-Buckets downsampling — the method behind the API's `decimate` option. */
export function lttb(points: SensorMeasurement[], samples: number): SensorMeasurement[] {
  if (samples >= points.length || samples < 3) return points;
  const xs = points.map((p) => Date.parse(p.datetimeMeasure));
  const out: SensorMeasurement[] = [points[0]];
  const bucket = (points.length - 2) / (samples - 2);
  let a = 0;
  for (let i = 0; i < samples - 2; i++) {
    const nextStart = Math.floor((i + 1) * bucket) + 1;
    const nextEnd = Math.min(Math.floor((i + 2) * bucket) + 1, points.length);
    let avgX = 0;
    let avgY = 0;
    for (let j = nextStart; j < nextEnd; j++) {
      avgX += xs[j];
      avgY += points[j].value;
    }
    const n = Math.max(nextEnd - nextStart, 1);
    avgX /= n;
    avgY /= n;

    const start = Math.floor(i * bucket) + 1;
    const end = Math.floor((i + 1) * bucket) + 1;
    let maxArea = -1;
    let pick = start;
    for (let j = start; j < end; j++) {
      const area = Math.abs((xs[a] - avgX) * (points[j].value - points[a].value) - (xs[a] - xs[j]) * (avgY - points[a].value));
      if (area > maxArea) {
        maxArea = area;
        pick = j;
      }
    }
    out.push(points[pick]);
    a = pick;
  }
  out.push(points[points.length - 1]);
  return out;
}

function applyMeasurementFilter(rows: SensorMeasurement[], filter: MeasurementFilter = {}): SensorMeasurement[] {
  const cond = filter.where?.datetimeMeasure;
  let out = rows;
  if (cond) {
    const [from, to] = cond.between ?? [];
    out = out.filter((m) => {
      const t = m.datetimeMeasure;
      if (from !== undefined && to !== undefined && (t < from || t > to)) return false;
      if (cond.gt !== undefined && t <= cond.gt) return false;
      if (cond.lt !== undefined && t >= cond.lt) return false;
      return true;
    });
  }
  // Decimate in chronological order, then apply ordering and paging
  if (filter.decimate?.method === 'lttb') out = lttb(out, filter.decimate.samples);
  if (filter.order === 'datetimeMeasure DESC') out = [...out].reverse();
  const start = filter.offset ?? 0;
  return out.slice(start, filter.limit !== undefined ? start + filter.limit : undefined);
}

// --- Devices ----------------------------------------------------------------------------

const visibleDevices = () => devices.filter((d) => !d.deleted);

/** GET /devices and GET /devices?filter={...} */
export async function getDevices(filter?: WhysorFilter<WhysorDevice>): Promise<WhysorDevice[]> {
  return applyFilter(visibleDevices(), filter);
}

/** GET /devices/{id} — the API responds 404 for unknown IDs; we return null. */
export async function getDeviceById(id: string): Promise<WhysorDevice | null> {
  return visibleDevices().find((d) => d.id === id) ?? null;
}

/** GET /devices/findOne?filter={...} */
export async function findDevice(filter?: WhysorFilter<WhysorDevice>): Promise<WhysorDevice | null> {
  return applyFilter(visibleDevices(), { ...filter, limit: 1 })[0] ?? null;
}

/** GET /devices/count?where={...} */
export async function countDevices(where?: WhysorWhere<WhysorDevice>): Promise<number> {
  return visibleDevices().filter((d) => matchesWhere(d, where)).length;
}

// --- Sensors ----------------------------------------------------------------------------

/** GET /sensors and GET /sensors?filter={...} */
export async function getSensors(filter?: WhysorFilter<WhysorSensor>): Promise<WhysorSensor[]> {
  return applyFilter(sensors, filter);
}

/** GET /sensors?filter={"where":{"deviceId":"..."}} */
export async function getSensorsByDeviceId(deviceId: string): Promise<WhysorSensor[]> {
  return getSensors({ where: { deviceId }, order: 'created ASC' });
}

/** GET /sensors/{id} */
export async function getSensorById(id: string): Promise<WhysorSensor | null> {
  return sensors.find((s) => s.id === id) ?? null;
}

/** GET /sensors/findOne?filter={...} */
export async function findSensor(filter?: WhysorFilter<WhysorSensor>): Promise<WhysorSensor | null> {
  return applyFilter(sensors, { ...filter, limit: 1 })[0] ?? null;
}

/** GET /sensors/count?where={...} */
export async function countSensors(where?: WhysorWhere<WhysorSensor>): Promise<number> {
  return sensors.filter((s) => matchesWhere(s, where)).length;
}

// --- Measurements -----------------------------------------------------------------------

/** GET /sensors/{id}/read?filter={...} */
export async function getSensorMeasurements(sensorId: string, filter?: MeasurementFilter): Promise<SensorMeasurement[]> {
  return applyMeasurementFilter(measurementsBySensor[sensorId] ?? [], filter);
}

/** POST /sensors/read — responds with an object keyed by sensor ID. */
export async function readSensors(sensorIds: string[], filter?: MeasurementFilter): Promise<SensorReadings> {
  const entries = await Promise.all(sensorIds.map(async (id) => [id, await getSensorMeasurements(id, filter)] as const));
  return Object.fromEntries(entries);
}

/** Most recent reading(s) per sensor, newest first — `POST /sensors/read` with a DESC limit. */
export async function getLatestMeasurements(sensorIds: string[], count = 1): Promise<SensorReadings> {
  return readSensors(sensorIds, { order: 'datetimeMeasure DESC', limit: count });
}

/**
 * The moment the data reflects. Mock data is frozen, so freshness and "last hour" style ranges
 * are measured against this snapshot; a live implementation would return the current time.
 */
export async function getDataSnapshotTime(): Promise<string> {
  return MOCK_SNAPSHOT_TIME;
}

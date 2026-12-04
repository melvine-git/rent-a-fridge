import { BatteryMedium, CloudSun, Droplets, Gauge, Thermometer, type LucideIcon } from 'lucide-react';
import type { Tone } from '@/lib/domain';
import type { SensorMeasurement, WhysorSensor } from '@/types/whysor';

/**
 * Presentation config for known sensor tags. The Whysor measurement payload carries no unit,
 * so a unit is shown only for tags listed here; anything else renders the raw number.
 */
const TAG_CONFIG: Record<string, { label: string; unit?: string; decimals: number; icon: LucideIcon }> = {
  temperature: { label: 'Temperature', unit: '°C', decimals: 1, icon: Thermometer },
  humidity: { label: 'Humidity', unit: '%', decimals: 0, icon: Droplets },
  dew_point: { label: 'Dew point', unit: '°C', decimals: 1, icon: CloudSun },
  battery: { label: 'Battery', unit: 'V', decimals: 2, icon: BatteryMedium },
};

export interface TagMeta {
  label: string;
  unit?: string;
  decimals?: number;
  icon: LucideIcon;
  known: boolean;
}

export function tagMeta(tag: string): TagMeta {
  const cfg = TAG_CONFIG[tag];
  if (cfg) return { ...cfg, known: true };
  const words = tag.replace(/[_-]+/g, ' ').trim();
  const label = words.length <= 4 ? words.toUpperCase() : words.charAt(0).toUpperCase() + words.slice(1);
  return { label: label || 'Unknown', icon: Gauge, known: false };
}

export function sensorDisplayName(sensor: Pick<WhysorSensor, 'name' | 'tag'>): string {
  return sensor.name.trim() || tagMeta(sensor.tag).label;
}

/** "3.2 °C", "72%", or the raw value when the tag's unit is unknown. */
export function formatReading(value: number, tag: string): string {
  const { unit, decimals } = tagMeta(tag);
  const num = decimals !== undefined ? value.toFixed(decimals) : String(value);
  if (!unit) return num;
  return unit === '%' ? `${num}%` : `${num} ${unit}`;
}

// --- Freshness ----------------------------------------------------------------------------

export type SensorStatus = 'reporting' | 'stale' | 'no-data';

/** A sensor counts as reporting when its latest reading is within this window of the snapshot. */
const FRESH_MS = 2 * 60 * 60 * 1000;

export const SENSOR_STATUS_META: Record<SensorStatus, { label: string; tone: Tone; hint: string }> = {
  reporting: { label: 'Reporting', tone: 'success', hint: 'Latest reading within 2 hours of the data snapshot' },
  stale: { label: 'Stale', tone: 'warning', hint: 'No reading in the 2 hours before the data snapshot' },
  'no-data': { label: 'No data', tone: 'neutral', hint: 'This sensor has no measurements' },
};

export function sensorStatus(latest: SensorMeasurement | null | undefined, snapshotIso: string): SensorStatus {
  if (!latest) return 'no-data';
  return Date.parse(snapshotIso) - Date.parse(latest.datetimeMeasure) <= FRESH_MS ? 'reporting' : 'stale';
}

// --- Dates (always UTC so server and client render identically) --------------------------

/** "4 Dec 2026, 08:00" */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });
}

/** "4 Dec 2026" */
export function formatDateUTC(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** "3h 20m before snapshot" style age relative to the data snapshot (not the wall clock). */
export function formatAge(iso: string, snapshotIso: string): string {
  const mins = Math.max(0, Math.round((Date.parse(snapshotIso) - Date.parse(iso)) / 60_000));
  if (mins < 1) return 'at snapshot';
  if (mins < 60) return `${mins}m before snapshot`;
  const h = Math.floor(mins / 60);
  if (h < 48) return `${h}h before snapshot`;
  return `${Math.floor(h / 24)}d before snapshot`;
}

export function formatCoords(loc?: { latitude: number; longitude: number }): string | null {
  return loc ? `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}` : null;
}

// --- History ranges ---------------------------------------------------------------------------

export type HistoryRange = '1h' | '24h' | '7d' | '30d' | 'custom';

export const HISTORY_RANGES: { value: HistoryRange; label: string; ms?: number }[] = [
  { value: '1h', label: 'Last hour', ms: 60 * 60 * 1000 },
  { value: '24h', label: 'Last 24 hours', ms: 24 * 60 * 60 * 1000 },
  { value: '7d', label: 'Last 7 days', ms: 7 * 24 * 60 * 60 * 1000 },
  { value: '30d', label: 'Last 30 days', ms: 30 * 24 * 60 * 60 * 1000 },
  { value: 'custom', label: 'Custom' },
];

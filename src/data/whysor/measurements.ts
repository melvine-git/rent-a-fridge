import type { SensorMeasurement, SensorReadings } from '@/types/whysor';

/**
 * Mock measurement history. Values are generated deterministically (seeded PRNG) so they
 * are identical on every load — they are demo data, not live readings.
 *
 * The dataset is frozen at MOCK_SNAPSHOT_TIME; it does not advance with the clock.
 */
export const MOCK_SNAPSHOT_TIME = '2026-12-04T08:00:00.000Z';

const SNAPSHOT_MS = Date.parse(MOCK_SNAPSHOT_TIME);
const HISTORY_DAYS = 30;
const MIN = 60_000;
const HOUR = 60 * MIN;

/** mulberry32 — tiny deterministic PRNG */
function prng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Approximately normal noise in roughly [-1, 1] */
const noise = (rand: () => number) => (rand() + rand() + rand() - 1.5) / 1.5;

const round = (v: number, decimals: number) => Math.round(v * 10 ** decimals) / 10 ** decimals;

function timeline(intervalMin: number, endIso = MOCK_SNAPSHOT_TIME): number[] {
  const end = Date.parse(endIso);
  const start = SNAPSHOT_MS - HISTORY_DAYS * 24 * HOUR;
  const out: number[] = [];
  for (let t = start; t <= end; t += intervalMin * MIN) out.push(t);
  return out;
}

function series(sensorId: string, times: number[], values: number[]): SensorMeasurement[] {
  return times.map((t, i) => ({
    sensorId,
    datetimeMeasure: new Date(t).toISOString(),
    value: values[i],
    groupId: null,
    metadata: null,
  }));
}

const hourOfDay = (t: number) => new Date(t).getUTCHours() + new Date(t).getUTCMinutes() / 60;
const dayIndex = (t: number) => (t - SNAPSHOT_MS) / (24 * HOUR);
const isWorkingHours = (t: number) => {
  const d = new Date(t);
  const h = d.getUTCHours();
  return d.getUTCDay() > 0 && d.getUTCDay() < 6 && h >= 8 && h < 17;
};

/** Door-opening events: occasional bumps during working hours that decay over ~30 minutes. */
function doorEvents(times: number[], rand: () => number, chance: number): number[] {
  let level = 0;
  return times.map((t) => {
    level *= 0.55;
    if (isWorkingHours(t) && rand() < chance) level += 1;
    return Math.min(level, 1.6);
  });
}

function build(): SensorReadings {
  const out: SensorReadings = {};

  // Weather station (hourly, like the documented 07:00 sample)
  {
    const times = timeline(60);
    const rand = prng(1);
    const diurnal = times.map((t) => Math.sin((2 * Math.PI * (hourOfDay(t) - 8)) / 24));
    const drift = times.map((t) => Math.sin((2 * Math.PI * dayIndex(t)) / 5.3));
    out['sen-0002-mock'] = series('sen-0002-mock', times, times.map((_, i) => round(6 + 3 * diurnal[i] + 2.5 * drift[i] + 0.5 * noise(rand), 1)));
    out['sen-0001-mock'] = series('sen-0001-mock', times, times.map((_, i) => Math.round(Math.min(100, Math.max(55, 86 - 8 * diurnal[i] - 5 * drift[i] + 3 * noise(rand))))));
  }

  // Cold Store Monitor A (10-minute)
  {
    const times = timeline(10);
    const rand = prng(3);
    const doors = doorEvents(times, rand, 0.05);
    const excursionStart = Date.parse('2026-11-21T13:00:00.000Z');
    const temps = times.map((t, i) => {
      const cycle = 0.25 * Math.sin((2 * Math.PI * t) / (40 * MIN));
      const hrs = (t - excursionStart) / HOUR;
      // A two-hour temperature excursion — e.g. a door left ajar
      const excursion = hrs >= 0 && hrs <= 2.5 ? 5.2 * Math.sin((Math.PI * hrs) / 2.5) : 0;
      return round(3.2 + cycle + 1.6 * doors[i] + excursion + 0.15 * noise(rand), 1);
    });
    const rh = times.map((_, i) => round(Math.min(98, 72 + 5 * doors[i] + 1.5 * noise(rand)), 1));
    out['sen-0003-mock'] = series('sen-0003-mock', times, temps);
    out['sen-0004-mock'] = series('sen-0004-mock', times, rh);
    // Virtual dew point (Magnus formula) derived from the two channels above
    out['sen-0006-mock'] = series(
      'sen-0006-mock',
      times,
      times.map((_, i) => {
        const g = Math.log(rh[i] / 100) + (17.62 * temps[i]) / (243.12 + temps[i]);
        return round((243.12 * g) / (17.62 - g), 1);
      })
    );

    const hourly = timeline(60);
    const r2 = prng(5);
    out['sen-0005-mock'] = series('sen-0005-mock', hourly, hourly.map((_, i) => round(3.62 - (0.07 * i) / hourly.length + 0.006 * noise(r2), 2)));
  }

  // Freezer Logger B
  {
    const times = timeline(10);
    const rand = prng(7);
    out['sen-0007-mock'] = series(
      'sen-0007-mock',
      times,
      times.map((t) => {
        const sinceDefrost = (t % (8 * HOUR)) / MIN;
        const defrost = sinceDefrost < 20 ? 6 * Math.sin((Math.PI * sinceDefrost) / 20) : 0;
        return round(-19.5 + 0.6 * Math.sin((2 * Math.PI * t) / (55 * MIN)) + defrost + 0.2 * noise(rand), 1);
      })
    );
    const hourly = timeline(60);
    const r2 = prng(8);
    out['sen-0008-mock'] = series('sen-0008-mock', hourly, hourly.map((_, i) => round(3.41 - (0.1 * i) / hourly.length + 0.006 * noise(r2), 2)));
    const r3 = prng(9);
    out['sen-0009-mock'] = series('sen-0009-mock', hourly, hourly.map(() => Math.round(-88 + 6 * noise(r3))));
  }

  // Chiller Gateway C (sen-0013-mock is a virtual channel with no readings yet)
  {
    const times = timeline(10);
    const rand = prng(10);
    out['sen-0010-mock'] = series('sen-0010-mock', times, times.map((t) => round(5 + 0.8 * Math.sin((2 * Math.PI * (hourOfDay(t) - 9)) / 24) + 0.2 * noise(rand), 1)));
    out['sen-0011-mock'] = series('sen-0011-mock', times, times.map(() => round(78 + 2 * noise(rand), 1)));
    out['sen-0013-mock'] = [];
  }

  // Legacy Probe D — stopped reporting when the device was deactivated
  {
    const times = timeline(10, '2026-11-25T08:00:00.000Z');
    const rand = prng(12);
    out['sen-0012-mock'] = series('sen-0012-mock', times, times.map((t) => round(4.1 + 0.4 * Math.sin((2 * Math.PI * dayIndex(t)) / 3) + 0.2 * noise(rand), 1)));
  }

  return out;
}

/** Measurements keyed by sensor ID (the `POST /sensors/read` shape), each sorted oldest first. */
export const measurementsBySensor: SensorReadings = build();

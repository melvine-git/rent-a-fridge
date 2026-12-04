/**
 * Whysor API (https://api.whysor.com) response shapes. These mirror the documented
 * payloads exactly — presentation-only data (labels, units) lives in `lib/whysor-display.ts`.
 */

export interface WhysorDevice {
  id: string;
  active: boolean;
  externalDomain: string;
  externalId: string;
  additionalId: string;
  name: string;
  description: string;
  additionalInfo: {
    location?: { latitude: number; longitude: number };
    [key: string]: unknown;
  };
  deleted: boolean;
  created: string;
  modified: string;
  organizationId: string;
}

export interface WhysorSensor {
  id: string;
  name: string;
  description: string;
  tag: string;
  hasForecast: boolean;
  virtual: boolean;
  additionalInfo: Record<string, unknown>;
  calibrations: unknown[];
  deviceId: string;
  created: string;
  modified: string;
}

export interface SensorMeasurement {
  sensorId: string;
  datetimeMeasure: string;
  value: number;
  groupId: string | null;
  metadata: unknown | null;
}

/** `POST /sensors/read` responds with an object keyed by sensor ID, not an array. */
export type SensorReadings = Record<string, SensorMeasurement[]>;

/** `POST /users/login` response — `id` is the access token, sent later as `Authorization: <token>`. */
export interface WhysorAccessToken {
  id: string;
  ttl: number;
  created: string;
  userId: string;
}

// --- LoopBack-style filters accepted by the Whysor endpoints -------------------------------

export type WhysorOrder = `${string} ${'ASC' | 'DESC'}`;

export type WhysorWhere<T> = { [K in keyof T]?: T[K] | { inq: T[K][] } };

export interface WhysorFilter<T> {
  where?: WhysorWhere<T>;
  order?: WhysorOrder | WhysorOrder[];
  limit?: number;
  offset?: number;
}

export interface DateCondition {
  between?: [string, string];
  gt?: string;
  lt?: string;
}

/** Filter for `GET /sensors/{id}/read`, including LTTB downsampling. `samples` is a target, not exact. */
export interface MeasurementFilter {
  where?: { datetimeMeasure?: DateCondition };
  order?: 'datetimeMeasure ASC' | 'datetimeMeasure DESC';
  limit?: number;
  offset?: number;
  decimate?: { method: 'lttb'; samples: number };
}

// --- Composed view models (not API types) ----------------------------------------------------

export interface DeviceWithSensors extends WhysorDevice {
  sensors: WhysorSensor[];
}

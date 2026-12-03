import 'server-only';
import { createHash } from 'crypto';
import { cookies } from 'next/headers';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AuthSession, Database } from '@/types';

type Collection = 'staff' | 'customers' | 'units' | 'bookings' | 'dockets' | 'serviceableComponents' | 'notifications';

const TABLES: Record<Collection, string> = {
  staff: 'staff',
  customers: 'customers',
  units: 'units',
  bookings: 'bookings',
  dockets: 'dockets',
  serviceableComponents: 'serviceable_components',
  notifications: 'notifications',
};

let client: SupabaseClient | undefined;

export function supabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set');
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

/** Serialised rows as loaded, so writeDb only saves what changed. */
const loaded = new WeakMap<Database, Record<Collection, Map<string, string>>>();

function snapshot(db: Database): Record<Collection, Map<string, string>> {
  const snap = {} as Record<Collection, Map<string, string>>;
  for (const key of Object.keys(TABLES) as Collection[]) {
    snap[key] = new Map((db[key] ?? []).map((r) => [r.id, JSON.stringify(r)]));
  }
  return snap;
}

/**
 * Every request-scoped data access requires a valid login session. Calls made
 * outside a request (CLI scripts, migrations seeds) are allowed through.
 */
async function requireSession(): Promise<void> {
  let token: string | undefined;
  try {
    token = (await cookies()).get('raf_session')?.value;
  } catch {
    return; // No request context (scripts) — nothing to check against
  }
  if (!token) throw new Error('Unauthorized');
  const hash = createHash('sha256').update(token).digest('hex');
  const { data, error } = await supabase().from('sessions').select('data').eq('data->>tokenHash', hash).limit(1);
  const session = data?.[0]?.data as AuthSession | undefined;
  if (error || !session || Date.parse(session.expiresAt) <= Date.now()) throw new Error('Unauthorized');
}

export async function readDb(): Promise<Database> {
  await requireSession();
  const keys = Object.keys(TABLES) as Collection[];
  const results = await Promise.all(
    keys.map((key) => supabase().from(TABLES[key]).select('data').order('seq'))
  );
  const db = { staff: [], customers: [], units: [], bookings: [], dockets: [] } as Database;
  results.forEach(({ data, error }, i) => {
    // Notification state lives in its own table; tolerate it being absent so the app
    // still works in environments where the migration has not been run yet.
    if (error) {
      if (keys[i] === 'notifications') return;
      throw new Error(`Failed to load ${keys[i]}: ${error.message}`);
    }
    const rows = (data ?? []).map((r) => r.data);
    // No saved list yet means "use the default serviceable components"
    if (keys[i] === 'serviceableComponents') db.serviceableComponents = rows.length ? rows : undefined;
    else (db[keys[i]] as unknown[]) = rows;
  });
  loaded.set(db, snapshot(db));
  return db;
}

export async function writeDb(db: Database): Promise<void> {
  await requireSession();
  const before = loaded.get(db);
  if (!before) throw new Error('writeDb must be given a database returned by readDb');
  const after = snapshot(db);
  const now = new Date().toISOString();

  await Promise.all(
    (Object.keys(TABLES) as Collection[]).flatMap((key) => {
      const changed = (db[key] ?? [])
        .filter((r) => before[key].get(r.id) !== after[key].get(r.id))
        .map((r) => ({ id: r.id, data: r, updated_at: now }));
      const removed = [...before[key].keys()].filter((id) => !after[key].has(id));
      const ops: PromiseLike<void>[] = [];
      if (changed.length) {
        ops.push(supabase().from(TABLES[key]).upsert(changed).then(({ error }) => {
          if (error) throw new Error(`Failed to save ${key}: ${error.message}`);
        }));
      }
      if (removed.length) {
        ops.push(supabase().from(TABLES[key]).delete().in('id', removed).then(({ error }) => {
          if (error) throw new Error(`Failed to delete ${key}: ${error.message}`);
        }));
      }
      return ops;
    })
  );
  loaded.set(db, after);
}

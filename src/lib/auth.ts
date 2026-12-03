import 'server-only';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/db';
import type { Admin, AuthSession } from '@/types';

const COOKIE = 'raf_session';
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

/* ---------------------------------- passwords ---------------------------------- */

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `scrypt:${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [alg, salt, hex] = stored.split(':');
  if (alg !== 'scrypt' || !salt || !hex) return false;
  const expected = Buffer.from(hex, 'hex');
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/* ------------------------------------ admins ------------------------------------ */

export async function listAdmins(): Promise<Admin[]> {
  const { data, error } = await supabase().from('admins').select('data').order('seq');
  if (error) throw new Error(`Failed to load admins: ${error.message}`);
  return (data ?? []).map((r) => r.data as Admin);
}

async function findAdminByUsername(username: string): Promise<Admin | undefined> {
  const admins = await listAdmins();
  const needle = username.trim().toLowerCase();
  return admins.find((a) => a.username.toLowerCase() === needle);
}

export async function insertAdmin(username: string, password: string): Promise<Admin> {
  const admin: Admin = {
    id: randomBytes(12).toString('hex'),
    username: username.trim(),
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  const { error } = await supabase().from('admins').insert({ id: admin.id, data: admin });
  if (error) throw new Error(`Failed to create admin: ${error.message}`);
  return admin;
}

export async function updateAdmin(admin: Admin): Promise<void> {
  const { error } = await supabase()
    .from('admins')
    .update({ data: admin, updated_at: new Date().toISOString() })
    .eq('id', admin.id);
  if (error) throw new Error(`Failed to update admin: ${error.message}`);
}

export async function deleteAdmin(id: string): Promise<void> {
  const { error } = await supabase().from('admins').delete().eq('id', id);
  if (error) throw new Error(`Failed to delete admin: ${error.message}`);
}

/** Creates the seed admin on first run so the app is never locked out. */
export async function ensureSeedAdmin(): Promise<void> {
  if ((await listAdmins()).length === 0) await insertAdmin('admin', 'admin123');
}

export async function verifyCredentials(username: string, password: string): Promise<Admin | null> {
  await ensureSeedAdmin();
  const admin = await findAdminByUsername(username);
  if (!admin || !verifyPassword(password, admin.passwordHash)) return null;
  return admin;
}

/* ----------------------------------- sessions ----------------------------------- */

const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');

async function listSessions(): Promise<AuthSession[]> {
  const { data, error } = await supabase().from('sessions').select('data').order('seq');
  if (error) throw new Error(`Failed to load sessions: ${error.message}`);
  return (data ?? []).map((r) => r.data as AuthSession);
}

async function pruneSessions(sessions: AuthSession[]): Promise<AuthSession[]> {
  const now = Date.now();
  const expired = sessions.filter((s) => Date.parse(s.expiresAt) <= now);
  if (expired.length) {
    await supabase()
      .from('sessions')
      .delete()
      .in('id', expired.map((s) => s.id));
  }
  return sessions.filter((s) => Date.parse(s.expiresAt) > now);
}

export async function createSession(adminId: string): Promise<void> {
  const token = randomBytes(32).toString('hex');
  const session: AuthSession = {
    id: randomBytes(12).toString('hex'),
    adminId,
    tokenHash: tokenHash(token),
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + SESSION_MS).toISOString(),
  };
  const { error } = await supabase().from('sessions').insert({ id: session.id, data: session });
  if (error) throw new Error(`Failed to create session: ${error.message}`);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(session.expiresAt),
  });
}

export async function getSessionAdmin(): Promise<Admin | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const hash = tokenHash(token);
  const session = (await pruneSessions(await listSessions())).find((s) => s.tokenHash === hash);
  if (!session) return null;
  const { data, error } = await supabase().from('admins').select('data').eq('id', session.adminId).limit(1);
  if (error) throw new Error(`Failed to load admin: ${error.message}`);
  return (data?.[0]?.data as Admin) ?? null;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    await supabase().from('sessions').delete().eq('data->>tokenHash', tokenHash(token));
  }
  store.delete(COOKIE);
}

/** Revokes every session belonging to an admin (used when an admin is removed). */
export async function destroySessionsFor(adminId: string): Promise<void> {
  const ids = (await listSessions()).filter((s) => s.adminId === adminId).map((s) => s.id);
  if (ids.length) await supabase().from('sessions').delete().in('id', ids);
}

'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { deleteImage, IMAGE_TYPES, MAX_UPLOAD_BYTES, saveImage } from '@/lib/uploads';
import {
  createSession,
  deleteAdmin,
  destroySession,
  destroySessionsFor,
  getSessionAdmin,
  hashPassword,
  insertAdmin,
  listAdmins,
  updateAdmin,
  verifyCredentials,
  verifyPassword,
} from '@/lib/auth';

export interface AuthFormState {
  error?: string;
  success?: string;
}

const str = (formData: FormData, key: string) => String(formData.get(key) ?? '').trim();

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const username = str(formData, 'username');
  const password = str(formData, 'password');
  if (!username || !password) return { error: 'Enter your username and password.' };

  const admin = await verifyCredentials(username, password);
  if (!admin) return { error: 'Invalid username or password.' };

  await createSession(admin.id);
  redirect('/dashboard');
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/login');
}

export async function addAdminAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!(await getSessionAdmin())) redirect('/login');

  const username = str(formData, 'username');
  const password = str(formData, 'password');
  if (username.length < 3) return { error: 'Username must be at least 3 characters.' };
  if (password.length < 8) return { error: 'Password must be at least 8 characters.' };

  const admins = await listAdmins();
  if (admins.some((a) => a.username.toLowerCase() === username.toLowerCase())) {
    return { error: 'An admin with that username already exists.' };
  }

  await insertAdmin(username, password);
  revalidatePath('/admins');
  return { success: `Added administrator “${username}”.` };
}

export async function removeAdminAction(formData: FormData): Promise<void> {
  const me = await getSessionAdmin();
  if (!me) redirect('/login');

  const id = str(formData, 'id');
  const admins = await listAdmins();
  if (id === me.id) return;
  if (admins.length <= 1) return;

  await deleteAdmin(id);
  await destroySessionsFor(id);
  revalidatePath('/admins');
}

export async function updateProfileAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const me = await getSessionAdmin();
  if (!me) redirect('/login');

  const username = str(formData, 'username');
  const currentPassword = str(formData, 'currentPassword');
  const newPassword = str(formData, 'newPassword');
  const confirmPassword = str(formData, 'confirmPassword');

  if (username.length < 3) return { error: 'Username must be at least 3 characters.' };
  if (newPassword) {
    if (!verifyPassword(currentPassword, me.passwordHash)) return { error: 'Current password is incorrect.' };
    if (newPassword.length < 8) return { error: 'New password must be at least 8 characters.' };
    if (newPassword !== confirmPassword) return { error: 'New passwords do not match.' };
  }

  const admins = await listAdmins();
  if (admins.some((a) => a.id !== me.id && a.username.toLowerCase() === username.toLowerCase())) {
    return { error: 'An admin with that username already exists.' };
  }

  // Optional profile photo — stored in the uploads bucket next to unit photos
  let photoUrl = me.photoUrl;
  const photo = formData.get('photo');
  if (photo instanceof File && photo.size > 0) {
    if (!IMAGE_TYPES[photo.type]) return { error: 'Profile photo must be a JPEG, PNG, WebP or GIF image.' };
    if (photo.size > MAX_UPLOAD_BYTES) return { error: 'Profile photo must be under 8 MB.' };
    photoUrl = await saveImage(['avatars'], Buffer.from(await photo.arrayBuffer()), photo.type);
    if (me.photoUrl) await deleteImage(me.photoUrl);
  }

  await updateAdmin({ ...me, username, photoUrl, passwordHash: newPassword ? hashPassword(newPassword) : me.passwordHash });
  revalidatePath('/', 'layout');
  return { success: 'Profile updated.' };
}

export async function removeProfilePhotoAction(): Promise<void> {
  const me = await getSessionAdmin();
  if (!me) redirect('/login');
  if (me.photoUrl) await deleteImage(me.photoUrl);
  await updateAdmin({ ...me, photoUrl: undefined });
  revalidatePath('/', 'layout');
}

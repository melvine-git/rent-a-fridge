'use client';

import { useActionState, useRef, useState, useTransition } from 'react';
import { CircleCheck, ImagePlus, Trash2, TriangleAlert, UserRound } from 'lucide-react';
import { removeProfilePhotoAction, updateProfileAction, type AuthFormState } from '@/lib/auth-actions';
import { Avatar } from '@/components/app/avatar';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Button } from '@/components/ui/button';

function Feedback({ state }: { state: AuthFormState }) {
  if (state.error) {
    return (
      <p role="alert" className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
        <TriangleAlert className="size-4 shrink-0" /> {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-emerald-600/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
        <CircleCheck className="size-4 shrink-0" /> {state.success}
      </p>
    );
  }
  return null;
}

export function ProfileView({ username, photoUrl }: { username: string; photoUrl?: string }) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(updateProfileAction, {});
  const [removing, startRemove] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const shown = preview ?? photoUrl;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-5 lg:gap-6">
      {/* Profile photo */}
      <section className="flex flex-col rounded-4xl border bg-card shadow-(--shadow-xs) lg:col-span-2">
        <header className="flex items-center gap-2.5 border-b px-5 py-4">
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 ring-1 ring-blue-600/20 ring-inset dark:text-blue-400 dark:ring-blue-400/25">
            <ImagePlus className="size-4" strokeWidth={2.2} />
          </span>
          <h2 className="text-sm font-semibold text-foreground">Profile photo</h2>
        </header>
        <div className="flex flex-col items-center gap-4 p-6">
          <Avatar name={username} src={shown} size="lg" className="size-24 rounded-full text-2xl" />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              Choose photo
            </Button>
            {photoUrl && !preview && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={removing}
                onClick={() => startRemove(() => removeProfilePhotoAction())}
              >
                <Trash2 /> {removing ? 'Removing…' : 'Remove'}
              </Button>
            )}
          </div>
          <p className="text-center text-xs text-muted-foreground">
            JPEG, PNG, WebP or GIF, up to 8 MB. Square photos look best.
            {preview && <span className="mt-1 block font-medium text-foreground">save changes below to apply.</span>}
          </p>
        </div>
      </section>

      {/* Details + password */}
      <section className="flex flex-col rounded-4xl border bg-card shadow-(--shadow-xs) lg:col-span-3">
        <header className="flex items-center gap-2.5 border-b px-5 py-4">
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 ring-1 ring-blue-600/20 ring-inset dark:text-blue-400 dark:ring-blue-400/25">
            <UserRound className="size-4" strokeWidth={2.2} />
          </span>
          <h2 className="text-sm font-semibold text-foreground">Account details</h2>
        </header>
        <form action={formAction} className="grid gap-4 p-5 sm:grid-cols-2">
          <input
            ref={fileRef}
            type="file"
            name="photo"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return setPreview(null);
              const url = URL.createObjectURL(file);
              setPreview((old) => {
                if (old) URL.revokeObjectURL(old);
                return url;
              });
            }}
          />

          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="pf-username" className="text-sm font-medium text-foreground">Username</label>
            <Input id="pf-username" name="username" defaultValue={username} required minLength={3} className="h-9" />
          </div>

          <div className="sm:col-span-2">
            <h3 className="text-sm font-medium text-foreground">Change password</h3>
            <p className="text-xs text-muted-foreground">Leave the new password blank to keep your current one.</p>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="pf-current" className="text-sm font-medium text-foreground">Current password</label>
            <PasswordInput id="pf-current" name="currentPassword" autoComplete="current-password" className="h-9" placeholder="Required only when changing password" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pf-new" className="text-sm font-medium text-foreground">New password</label>
            <PasswordInput id="pf-new" name="newPassword" autoComplete="new-password" minLength={8} className="h-9" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pf-confirm" className="text-sm font-medium text-foreground">Confirm new password</label>
            <PasswordInput id="pf-confirm" name="confirmPassword" autoComplete="new-password" className="h-9" />
          </div>

          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <Feedback state={state} />
            </div>
            <Button type="submit" disabled={pending} className="bg-(--brand-red) text-white hover:bg-(--brand-red-dark)">
              {pending ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

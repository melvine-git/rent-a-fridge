'use client';

import { useActionState } from 'react';
import { CircleCheck, ShieldCheck, Trash2, TriangleAlert, UserPlus, UserRound } from 'lucide-react';
import { addAdminAction, removeAdminAction, updateCredentialsAction, type AuthFormState } from '@/lib/auth-actions';
import { Avatar } from '@/components/app/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface AdminRow {
  id: string;
  username: string;
  createdAt: string;
}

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

const cardCls = 'flex flex-col rounded-4xl border bg-card shadow-(--shadow-xs)';
const headerCls = 'flex items-center gap-2.5 border-b px-5 py-4';
const iconChipCls = 'flex size-8 items-center justify-center rounded-lg bg-pink-600/10 text-pink-600 ring-1 ring-pink-600/20 ring-inset dark:text-pink-400 dark:ring-pink-400/25';

export function AdminsView({ admins, meId, meUsername }: { admins: AdminRow[]; meId: string; meUsername: string }) {
  const [addState, addAction, addPending] = useActionState<AuthFormState, FormData>(addAdminAction, {});
  const [credState, credAction, credPending] = useActionState<AuthFormState, FormData>(updateCredentialsAction, {});

  return (
    <div className="grid items-start gap-4 lg:grid-cols-5 lg:gap-6">
      <div className="space-y-4 lg:col-span-3 lg:space-y-5">
        {/* Administrators list */}
        <section className={cardCls}>
          <header className={headerCls}>
            <span className={iconChipCls}>
              <ShieldCheck className="size-4" strokeWidth={2.2} />
            </span>
            <h2 className="text-sm font-semibold text-foreground">Administrators</h2>
            <span className="tabular rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">{admins.length}</span>
          </header>
          <ul className="divide-y">
            {admins.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                <Avatar name={a.username} size="sm" className="rounded-full" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {a.username}
                    {a.id === meId && <span className="ml-2 rounded-full bg-pink-600/10 px-2 py-0.5 text-[11px] font-semibold text-pink-600 dark:text-pink-400">You</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">Added {formatDate(a.createdAt.slice(0, 10))}</p>
                </div>
                {a.id !== meId && (
                  <form action={removeAdminAction}>
                    <input type="hidden" name="id" value={a.id} />
                    <button
                      type="submit"
                      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remove ${a.username}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* My credentials */}
        <section className={cardCls}>
          <header className={headerCls}>
            <span className={iconChipCls}>
              <UserRound className="size-4" strokeWidth={2.2} />
            </span>
            <h2 className="text-sm font-semibold text-foreground">Your credentials</h2>
          </header>
          <form action={credAction} className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="cred-username" className="text-sm font-medium text-foreground">Username</label>
              <Input id="cred-username" name="username" defaultValue={meUsername} required minLength={3} className="h-9" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="cred-current" className="text-sm font-medium text-foreground">Current password</label>
              <Input id="cred-current" name="currentPassword" type="password" autoComplete="current-password" required className="h-9" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cred-new" className="text-sm font-medium text-foreground">New password</label>
              <Input id="cred-new" name="newPassword" type="password" autoComplete="new-password" minLength={8} className="h-9" placeholder="Leave blank to keep" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cred-confirm" className="text-sm font-medium text-foreground">Confirm new password</label>
              <Input id="cred-confirm" name="confirmPassword" type="password" autoComplete="new-password" className="h-9" />
            </div>
            <div className={cn('flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between')}>
              <div className="flex-1">
                <Feedback state={credState} />
              </div>
              <Button type="submit" disabled={credPending} className="bg-(--brand-red) text-white hover:bg-(--brand-red-dark)">
                {credPending ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </form>
        </section>
      </div>

      {/* Add admin */}
      <section className={cn(cardCls, 'lg:col-span-2')}>
        <header className={headerCls}>
          <span className={iconChipCls}>
            <UserPlus className="size-4" strokeWidth={2.2} />
          </span>
          <h2 className="text-sm font-semibold text-foreground">Add administrator</h2>
        </header>
        <form action={addAction} className="space-y-4 p-5">
          <div className="space-y-1.5">
            <label htmlFor="add-username" className="text-sm font-medium text-foreground">Username</label>
            <Input id="add-username" name="username" required minLength={3} className="h-9" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="add-password" className="text-sm font-medium text-foreground">Password</label>
            <Input id="add-password" name="password" type="password" autoComplete="new-password" required minLength={8} className="h-9" />
            <p className="text-xs text-muted-foreground">Minimum 8 characters. Share it with the new admin securely.</p>
          </div>
          <Feedback state={addState} />
          <Button type="submit" disabled={addPending} className="bg-(--brand-red) text-white hover:bg-(--brand-red-dark)">
            {addPending ? 'Adding…' : 'Add administrator'}
          </Button>
        </form>
      </section>
    </div>
  );
}

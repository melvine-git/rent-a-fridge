'use client';

import { useActionState } from 'react';
import { CircleCheck, ShieldCheck, Trash2, TriangleAlert, UserPlus } from 'lucide-react';
import { addAdminAction, removeAdminAction, type AuthFormState } from '@/lib/auth-actions';
import { Avatar } from '@/components/app/avatar';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface AdminRow {
  id: string;
  username: string;
  photoUrl?: string;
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
const iconChipCls = 'flex size-8 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 ring-1 ring-blue-600/20 ring-inset dark:text-blue-400 dark:ring-blue-400/25';

export function AdminsView({ admins, meId }: { admins: AdminRow[]; meId: string }) {
  const [addState, addAction, addPending] = useActionState<AuthFormState, FormData>(addAdminAction, {});

  return (
    <div className="grid items-start gap-4 lg:grid-cols-5 lg:gap-6">
      {/* Administrators list */}
      <section className={cn(cardCls, 'lg:col-span-3')}>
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
              <Avatar name={a.username} src={a.photoUrl} size="sm" className="rounded-full" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {a.username}
                  {a.id === meId && <span className="ml-2 rounded-full bg-blue-600/10 px-2 py-0.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400">You</span>}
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
            <PasswordInput id="add-password" name="password" autoComplete="new-password" required minLength={8} className="h-9" />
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

'use client';

import Image from 'next/image';
import { useActionState } from 'react';
import { KeyRound, TriangleAlert, UserRound } from 'lucide-react';
import { loginAction, type AuthFormState } from '@/lib/auth-actions';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Button } from '@/components/ui/button';

export function LoginForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(loginAction, {});

  return (
    <div className="w-full max-w-sm">
      <div className="rounded-4xl border bg-card p-8 shadow-(--shadow-lg)">
        <div className="flex flex-col items-center">
          <Image src="/andy-keery-logo.svg" alt="Andy Keery Temperature Controlled Solutions" width={190} height={40} priority unoptimized className="dark:hidden" />
          <Image src="/andy-keery-logo-light.svg" alt="Andy Keery Temperature Controlled Solutions" width={190} height={40} priority unoptimized className="hidden dark:block" />
          <h1 className="mt-6 text-lg font-semibold text-foreground">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">Rent-a-Fridge operations dashboard</p>
        </div>

        <form action={formAction} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="username" className="text-sm font-medium text-foreground">
              Username
            </label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="username" name="username" autoComplete="username" autoFocus required className="h-10 pl-9" placeholder="admin" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <PasswordInput id="password" name="password" autoComplete="current-password" required className="h-10 pl-9" placeholder="••••••••" />
            </div>
          </div>

          {state.error && (
            <p role="alert" className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <TriangleAlert className="size-4 shrink-0" /> {state.error}
            </p>
          )}

          <Button type="submit" size="lg" disabled={pending} className="h-10 w-full bg-(--brand-red) text-white hover:bg-(--brand-red-dark)">
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Andy Keery Refrigeration</p>
    </div>
  );
}

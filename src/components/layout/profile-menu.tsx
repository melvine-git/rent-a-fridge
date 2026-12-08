'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import { ChevronDown, LogOut, Settings, UserRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/app/avatar';
import { logoutAction } from '@/lib/auth-actions';
import type { ShellData } from '@/types';

const ROLE_LABELS: Record<string, string> = {
  MANAGER: 'Manager',
  ADMIN: 'Administrator',
  DRIVER: 'Driver',
};

export function ProfileMenu({ operator }: { operator?: ShellData['operator'] }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const name = operator?.name ?? 'Staff member';
  const role = operator ? ROLE_LABELS[operator.role] ?? operator.role : 'Staff';

  const itemCls =
    'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-foreground/80 transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:bg-muted';

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return;
        closeTimer.current = setTimeout(() => setOpen(false), 150);
      }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-9 items-center gap-2 rounded-full py-1 pr-3 pl-1 transition-colors hover:bg-white/10"
      >
        <Avatar name={name} src={operator?.photoUrl} size="sm" className="rounded-full" />
        <span className="hidden text-left md:block">
          <span className="block text-[13px] leading-tight font-medium text-white">{name}</span>
          <span className="block text-[11px] leading-tight text-white/60">{role}</span>
        </span>
        <ChevronDown className={cn('hidden size-3.5 text-white/60 transition-transform md:block', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 origin-top-right rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-(--shadow-lg)"
        >
          <div className="border-b px-2.5 pt-1.5 pb-2.5">
            <div className="truncate text-sm font-semibold">{name}</div>
            <div className="text-xs text-muted-foreground">{role}</div>
          </div>
          <div className="mt-1.5 space-y-0.5">
            <Link href="/profile" role="menuitem" onClick={() => setOpen(false)} className={itemCls}>
              <UserRound className="size-4 text-graphite dark:text-ash" /> My Profile
            </Link>
            <Link href="/admins" role="menuitem" onClick={() => setOpen(false)} className={itemCls}>
              <Settings className="size-4 text-graphite dark:text-ash" /> Account Settings
            </Link>
            <div className="border-t pt-1.5">
              <button
                role="menuitem"
                disabled={pending}
                onClick={() => startTransition(() => logoutAction())}
                className={cn(itemCls, 'text-(--brand-red) hover:bg-(--brand-red)/8 hover:text-(--brand-red)')}
              >
                <LogOut className="size-4" /> {pending ? 'Logging out…' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

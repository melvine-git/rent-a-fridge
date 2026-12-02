import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const TONES = {
  danger: { wrap: 'border-red-200 dark:border-red-400/30', head: 'bg-red-50/70 dark:bg-red-500/15', icon: 'text-red-600 dark:text-red-400', title: 'text-red-900 dark:text-red-300', desc: 'text-red-800/70 dark:text-red-400', divide: 'divide-red-100 dark:divide-red-400/20' },
  warning: { wrap: 'border-amber-200 dark:border-amber-400/30', head: 'bg-amber-50/70 dark:bg-amber-500/15', icon: 'text-amber-600 dark:text-amber-400', title: 'text-amber-900 dark:text-amber-300', desc: 'text-amber-800/70 dark:text-amber-400', divide: 'divide-amber-100 dark:divide-amber-400/20' },
  info: { wrap: 'border-sky-200 dark:border-sky-400/30', head: 'bg-sky-50/70 dark:bg-sky-500/15', icon: 'text-sky-600 dark:text-sky-400', title: 'text-sky-900 dark:text-sky-300', desc: 'text-sky-800/70 dark:text-sky-400', divide: 'divide-sky-100 dark:divide-sky-400/20' },
} as const;

interface AlertBannerProps {
  tone: keyof typeof TONES;
  icon: LucideIcon;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

/** Inline alert with optional list body (children should be <li> elements). */
export function AlertBanner({ tone, icon: Icon, title, description, action, children, className }: AlertBannerProps) {
  const t = TONES[tone];
  return (
    <section className={cn('overflow-hidden rounded-[var(--radius-lg)] border bg-card shadow-(--shadow-xs)', t.wrap, className)}>
      <div className={cn('flex items-center gap-3 px-4 py-3', t.head)}>
        <Icon className={cn('size-4 shrink-0', t.icon)} />
        <div className="min-w-0 flex-1">
          <span className={cn('text-sm font-semibold', t.title)}>{title}</span>
          {description && <span className={cn('ml-2 hidden text-sm sm:inline', t.desc)}>{description}</span>}
        </div>
        {action}
      </div>
      {children && <ul className={cn('divide-y', t.divide)}>{children}</ul>}
    </section>
  );
}

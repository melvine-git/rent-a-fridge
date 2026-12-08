import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const TONES = {
  danger: { wrap: 'border-brand/25 dark:border-brand/30', head: 'bg-brand/10 dark:bg-brand/15', icon: 'text-brand dark:text-brand', title: 'text-brand', desc: 'text-brand/70 dark:text-brand', divide: 'divide-brand/15 dark:divide-brand/20' },
  warning: { wrap: 'border-smoke/25 dark:border-smoke/40', head: 'bg-graphite/8 dark:bg-graphite/15', icon: 'text-graphite dark:text-ash', title: 'text-ink dark:text-silver', desc: 'text-ink/70 dark:text-ash', divide: 'divide-smoke/20 dark:divide-smoke/40' },
  info: { wrap: 'border-smoke/25 dark:border-smoke/40', head: 'bg-graphite/8 dark:bg-graphite/15', icon: 'text-graphite dark:text-ash', title: 'text-ink dark:text-silver', desc: 'text-ink/70 dark:text-ash', divide: 'divide-smoke/20 dark:divide-smoke/40' },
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

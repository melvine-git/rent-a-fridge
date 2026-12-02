import Link from 'next/link';
import { ArrowRight, Check, Moon, Sun, Sunrise } from 'lucide-react';
import { cn } from '@/lib/utils';

export type HeroIssue = { label: string; href: string; tone: 'danger' | 'warning' };

/** Same image the old promo banner used; swap for a self-hosted asset when ready. */
const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=1600&q=80&auto=format&fit=crop';

const ISSUE_TONE: Record<HeroIssue['tone'], string> = {
  danger: 'border-red-400/25 bg-red-500/15 text-red-200 hover:bg-red-500/25',
  warning: 'border-amber-400/25 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25',
};

/**
 * Dashboard hero: a dark editorial panel with brand imagery, the date, a large
 * greeting, and the day's issues as quiet alert chips.
 */
export function GreetingHero({
  date,
  day,
  greeting,
  issues,
  jobsToday,
  action,
}: {
  date: string;
  day: string;
  greeting: string;
  issues: HeroIssue[];
  jobsToday: number;
  action?: React.ReactNode;
}) {
  const part = greeting.endsWith('morning') ? 'morning' : greeting.endsWith('afternoon') ? 'afternoon' : 'evening';
  const Icon = part === 'morning' ? Sunrise : part === 'afternoon' ? Sun : Moon;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-stone-950 shadow-(--shadow-md)">
      {/* eslint-disable-next-line @next/next/no-img-element -- external placeholder URL, swapped for a hosted asset later */}
      <img
        src={HERO_IMAGE_URL}
        alt=""
        aria-hidden
        className="absolute inset-0 size-full object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-linear-to-r from-stone-950 via-stone-950/80 to-stone-950/40" />
      <div className="absolute inset-0 bg-linear-to-t from-stone-950/70 via-transparent to-stone-950/30" />

      <div className="relative flex flex-col gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-stone-400 uppercase">
            <Icon className="size-3.5 text-[var(--brand-red-light)]" strokeWidth={2.4} />
            {day} · {date}
          </p>

          <h1 className="font-display mt-3 text-[34px] leading-[1.05] font-bold tracking-[-0.03em] text-white sm:text-[46px]">
            {greeting}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {issues.length ? (
              issues.map((it) => (
                <Link
                  key={it.label}
                  href={it.href}
                  className={cn(
                    'group inline-flex h-8 items-center gap-2 rounded-full border px-3 text-[13px] font-medium backdrop-blur-sm transition-colors',
                    ISSUE_TONE[it.tone]
                  )}
                >
                  {it.label}
                  <ArrowRight className="size-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                </Link>
              ))
            ) : (
              <span className="inline-flex h-8 items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3 text-[13px] font-medium text-emerald-200 backdrop-blur-sm">
                <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                Everything is on track
              </span>
            )}
            <span className="text-[13px] text-stone-400">
              {jobsToday ? `${jobsToday} ${jobsToday === 1 ? 'job' : 'jobs'} on today's run` : 'Nothing on the run today'}
            </span>
          </div>
        </div>

        {action && <div className="shrink-0 lg:pb-1">{action}</div>}
      </div>
    </section>
  );
}

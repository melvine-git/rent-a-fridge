import { cn } from '@/lib/utils';
import { initials } from '@/lib/format';

const PALETTE = [
  'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400',
  'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-400',
  'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-400',
  'bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-400',
  'bg-teal-100 dark:bg-teal-500/20 text-teal-700 dark:text-teal-400',
  'bg-muted text-muted-foreground',
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function Avatar({ name, src, size = 'md', className }: { name: string; src?: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const cls = cn(
    'flex shrink-0 items-center justify-center overflow-hidden rounded-md font-semibold',
    size === 'sm' && 'size-7 text-[11px]',
    size === 'md' && 'size-9 text-xs',
    size === 'lg' && 'size-12 text-sm',
    !src && PALETTE[hash(name) % PALETTE.length],
    className
  );
  if (src) {
    return (
      <span aria-hidden className={cls}>
        {/* Small avatar thumbnails; plain img avoids next/image domain config for same-origin API routes */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="size-full object-cover" />
      </span>
    );
  }
  return (
    <span aria-hidden className={cls}>
      {initials(name)}
    </span>
  );
}

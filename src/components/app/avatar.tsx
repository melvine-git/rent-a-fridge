import { cn } from '@/lib/utils';
import { initials } from '@/lib/format';

const PALETTE = [
  'bg-graphite/10 dark:bg-graphite/20 text-graphite dark:text-ash',
  'bg-graphite/10 dark:bg-graphite/20 text-graphite dark:text-ash',
  'bg-graphite/10 dark:bg-graphite/20 text-graphite dark:text-ash',
  'bg-graphite/10 dark:bg-graphite/20 text-ink dark:text-ash',
  'bg-graphite/10 dark:bg-graphite/20 text-graphite dark:text-ash',
  'bg-graphite/10 dark:bg-graphite/20 text-graphite dark:text-ash',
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

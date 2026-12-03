'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';

const QUERY = '(prefers-reduced-motion: reduce)';

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(QUERY);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}

/**
 * Typewriter text: reveals `text` character by character on mount.
 * Renders the full string immediately under reduced motion.
 */
export function TypedText({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  const [len, setLen] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => {
      setLen((l) => {
        if (l >= text.length) {
          clearInterval(id);
          return l;
        }
        return l + 1;
      });
    }, 28);
    return () => clearInterval(id);
  }, [text, reduced]);

  const visible = reduced ? text : text.slice(0, len);
  const done = len >= text.length;
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{visible}</span>
      <span aria-hidden className={cn('ml-px inline-block w-px animate-pulse text-pink-600 dark:text-pink-400', (done || reduced) && 'opacity-0')}>
        |
      </span>
    </span>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Typewriter text: reveals `text` character by character on mount/when it changes.
 * Renders the full string immediately under reduced motion.
 */
export function TypedText({ text, className }: { text: string; className?: string }) {
  const [len, setLen] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLen(text.length);
      return;
    }
    setLen(0);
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
  }, [text]);

  const done = len >= text.length;
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{text.slice(0, len)}</span>
      <span aria-hidden className={cn('ml-px inline-block w-px animate-pulse text-pink-600 dark:text-pink-400', done && 'opacity-0')}>
        |
      </span>
    </span>
  );
}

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
      <span aria-hidden className={cn('ml-px inline-block w-px animate-pulse text-graphite dark:text-ash', (done || reduced) && 'opacity-0')}>
        |
      </span>
    </span>
  );
}

/**
 * Rotating typewriter: types each message, holds, erases, then types the next
 * in a loop. Renders the first message statically under reduced motion.
 */
export function CyclingText({ messages, className }: { messages: string[]; className?: string }) {
  const reduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [len, setLen] = useState(0);
  const [phase, setPhase] = useState<'typing' | 'hold' | 'deleting'>('typing');
  const msg = messages[idx] ?? '';

  useEffect(() => {
    if (reduced) return;
    let id: ReturnType<typeof setTimeout> | undefined;
    if (phase === 'typing') {
      id = len < msg.length ? setTimeout(() => setLen((l) => l + 1), 28) : setTimeout(() => setPhase('hold'), 0);
    } else if (phase === 'hold') {
      id = setTimeout(() => setPhase('deleting'), 2400);
    } else if (len > 0) {
      id = setTimeout(() => setLen((l) => l - 1), 14);
    } else {
      id = setTimeout(() => {
        setIdx((i) => (i + 1) % messages.length);
        setPhase('typing');
      }, 120);
    }
    return () => clearTimeout(id);
  }, [len, phase, idx, msg.length, messages.length, reduced]);

  const visible = reduced ? messages[0] ?? '' : msg.slice(0, len);
  return (
    <span className={className} aria-label={visible}>
      <span aria-hidden>{visible}</span>
      <span aria-hidden className={cn('ml-px inline-block w-px animate-pulse text-graphite dark:text-ash', reduced && 'opacity-0')}>
        |
      </span>
    </span>
  );
}

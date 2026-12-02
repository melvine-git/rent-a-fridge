'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { GBP } from '@/lib/domain';

export type AnimatedNumberFormat = 'number' | 'gbp' | 'percent';

const FORMATS: Record<AnimatedNumberFormat, (n: number) => string> = {
  number: (n) => Math.round(n).toLocaleString('en-GB'),
  gbp: (n) => GBP.format(Math.round(n)),
  percent: (n) => `${Math.round(n)}%`,
};

/**
 * Count-up number for dashboard stats. Animates from the previous value to the
 * new one on mount/change; renders the final value immediately under reduced motion.
 * `format` is a named preset because function props can't cross the server boundary.
 */
export function AnimatedNumber({ value, format = 'number' }: { value: number; format?: AnimatedNumberFormat }) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (reduced) return;
    const controls = animate(from.current, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(v),
    });
    from.current = value;
    return () => controls.stop();
  }, [value, reduced]);

  return <span className="tabular">{FORMATS[format](reduced ? value : display)}</span>;
}

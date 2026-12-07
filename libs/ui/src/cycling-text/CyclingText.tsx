import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@cloudvoyant/helical-ui';
import { cyclingTextStyles } from './styles';
import type { CyclingTextProps } from './types';

// types -----------------------------------------------------------------------

export type { CyclingTextProps } from './types';

// api -------------------------------------------------------------------------

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const ROLL_MS = 500;

export function CyclingText({ phrases, intervalMs = 2600, className }: CyclingTextProps) {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [width, setWidth] = useState<number>();
  const activeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (phrases.length < 2) return;
    const id = setInterval(() => {
      setActive((i) => {
        setPrev(i);
        return (i + 1) % phrases.length;
      });
    }, intervalMs);
    return () => clearInterval(id);
  }, [phrases.length, intervalMs]);

  useEffect(() => {
    if (prev == null) return;
    const t = setTimeout(() => setPrev(null), ROLL_MS + 20);
    return () => clearTimeout(t);
  }, [prev]);

  useIsoLayoutEffect(() => {
    if (activeRef.current) setWidth(activeRef.current.offsetWidth);
  }, [active, mounted]);

  if (!mounted) return <span className={className}>{phrases[active]}</span>;

  return (
    <span className={cyclingTextStyles.container} style={width != null ? { width } : undefined}>
      {prev != null && prev !== active && (
        <span
          key={`out-${prev}`}
          aria-hidden
          className={cn(cyclingTextStyles.outgoing, className)}
          style={{ animation: `tagline-roll-out ${ROLL_MS}ms ease-out forwards` }}
        >
          {phrases[prev]}
        </span>
      )}
      <span
        key={`in-${active}`}
        ref={activeRef}
        aria-label={phrases[active]}
        className={cn(cyclingTextStyles.incoming, className)}
        style={prev != null ? { animation: `tagline-roll-in ${ROLL_MS}ms ease-out` } : undefined}
      >
        {phrases[active]}
      </span>
    </span>
  );
}

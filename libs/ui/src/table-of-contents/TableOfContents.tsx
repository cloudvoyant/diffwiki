import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@cloudvoyant/helical-ui';
import { tableOfContentsStyles } from './styles';
import type { TableOfContentsProps } from './types';

// types -----------------------------------------------------------------------

export type { TableOfContentsProps, TocItem } from './types';

// api -------------------------------------------------------------------------

const SCROLL_OFFSET = 120;

export function TableOfContents({ items, title = 'On this page', className }: TableOfContentsProps) {
  const visible = useMemo(() => items.filter((item) => item.depth >= 2 && item.depth <= 3), [items]);
  const [active, setActive] = useState<string>(() => visible[0]?.value ?? '');
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (visible.length === 0) return;

    const compute = () => {
      rafRef.current = 0;

      const last = visible[visible.length - 1];
      const scrollEl = document.documentElement;
      const atBottom = window.innerHeight + window.scrollY >= scrollEl.scrollHeight - 2;

      if (atBottom && last) {
        setActive(last.value);
        return;
      }

      let current = visible[0]?.value ?? '';
      for (const item of visible) {
        const el = document.getElementById(item.value);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= SCROLL_OFFSET) {
          current = item.value;
        } else {
          break;
        }
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(compute);
      }
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [visible]);

  if (visible.length === 0) return null;

  return (
    <nav aria-label="Table of contents" className={cn(tableOfContentsStyles.nav, className)}>
      <p className={tableOfContentsStyles.title}>{title}</p>
      <ul className={tableOfContentsStyles.list}>
        {visible.map((item) => {
          const isCurrent = active === item.value;
          return (
            <li key={item.value}>
              <a
                href={`#${item.value}`}
                aria-current={isCurrent ? 'location' : undefined}
                className={cn(tableOfContentsStyles.link, isCurrent && tableOfContentsStyles.linkActive)}
                style={{
                  borderLeftColor: isCurrent ? 'var(--primary)' : 'transparent',
                  paddingLeft: `${0.625 + (item.depth - 2) * 0.625}rem`,
                }}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

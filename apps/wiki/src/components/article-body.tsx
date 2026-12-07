import { createElement, useEffect, useRef } from 'react';
import type { Root } from 'react-dom/client';
import { useRouter } from '@tanstack/react-router';
import { Prose } from '@cloudvoyant/helical-react';

// api -------------------------------------------------------------------------

const STATIC_EXPORT = import.meta.env.VITE_DIFFWIKI_STATIC === '1';

export function ArticleBody({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    let cancelled = false;
    const isCancelled = () => cancelled;
    const islandRoots: Root[] = [];
    void hydrateRichMarkdown(root, isCancelled, islandRoots);

    const onClick = STATIC_EXPORT
      ? null
      : (event: MouseEvent) => {
          if (event.defaultPrevented || event.button !== 0) return;
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const target = event.target as HTMLElement | null;
          const anchor = target?.closest('a');
          if (!anchor) return;
          if (anchor.target || anchor.hasAttribute('download') || anchor.getAttribute('rel') === 'external') return;
          const href = anchor.getAttribute('href');
          if (!href || !href.startsWith('/') || href.startsWith('//')) return;
          const [linkPath, linkHash] = href.split('#');
          const base = import.meta.env.BASE_URL.replace(/\/$/, '');
          const rawPath = window.location.pathname;
          const currentPath = base && rawPath.startsWith(base) ? rawPath.slice(base.length) || '/' : rawPath;
          if (linkHash !== undefined && linkPath.split('?')[0] === currentPath) {
            event.preventDefault();
            const el = linkHash ? document.getElementById(decodeURIComponent(linkHash)) : null;
            if (el) el.scrollIntoView();
            else window.scrollTo({ top: 0 });
            history.replaceState(null, '', `${base}${href}`);
            return;
          }
          event.preventDefault();
          const to = base && (href === base || href.startsWith(`${base}/`)) ? href.slice(base.length) || '/' : href;
          void router.navigate({ to });
        };
    if (onClick) root.addEventListener('click', onClick, true);

    const isFreshFence = (n: Node) =>
      n instanceof HTMLElement &&
      (n.matches('pre.shiki, pre.mermaid') || n.querySelector('pre.shiki, pre.mermaid') !== null);
    const contentObserver = new MutationObserver((records) => {
      if (records.some((r) => [...r.addedNodes].some(isFreshFence))) {
        void hydrateRichMarkdown(root, isCancelled, islandRoots);
      }
    });
    contentObserver.observe(root, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      if (onClick) root.removeEventListener('click', onClick, true);
      contentObserver.disconnect();
      queueMicrotask(() => {
        for (const r of islandRoots) r.unmount();
      });
    };
  }, [html, router]);

  return (
    <Prose className="max-w-none">
      <article ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
    </Prose>
  );
}

// helpers ---------------------------------------------------------------------

async function hydrateRichMarkdown(root: HTMLElement, isCancelled: () => boolean, roots: Root[]): Promise<void> {
  const codeBlocks = [...root.querySelectorAll<HTMLPreElement>('pre.shiki')].filter(
    (pre) => !pre.closest('[data-code-block]'),
  );
  const mermaidBlocks = [...root.querySelectorAll<HTMLElement>('pre.mermaid')];
  if (codeBlocks.length === 0 && mermaidBlocks.length === 0) return;

  const { createRoot } = await import('react-dom/client');
  if (isCancelled()) return;

  if (codeBlocks.length > 0) {
    const { CodeBlock } = await import('@cloudvoyant/helical-react/code-block');
    if (isCancelled()) return;
    for (const pre of codeBlocks) {
      if (!pre.isConnected || pre.closest('[data-code-block]')) continue;
      const codeEl = pre.querySelector('code');
      const langMatch = codeEl?.className.match(/language-(\S+)/);
      const rawLang = langMatch?.[1] ?? 'text';
      const language = rawLang === 'plaintext' ? 'text' : rawLang;
      const code = pre.textContent ?? '';
      const html = pre.outerHTML;

      const host = document.createElement('div');
      host.className = 'not-prose my-4';
      pre.replaceWith(host);

      const reactRoot = createRoot(host);
      reactRoot.render(createElement(CodeBlock, { code, language, html }));
      roots.push(reactRoot);
    }
  }

  if (mermaidBlocks.length > 0) {
    const { Mermaid } = await import('@cloudvoyant/helical-react/mermaid');
    if (isCancelled()) return;
    for (const pre of mermaidBlocks) {
      if (!pre.isConnected) continue;
      const code = pre.textContent ?? '';

      const host = document.createElement('div');
      host.className = 'not-prose my-4';
      pre.replaceWith(host);

      const reactRoot = createRoot(host);
      reactRoot.render(createElement(Mermaid, { code }));
      roots.push(reactRoot);
    }
  }
}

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
    const codeRoots: Root[] = [];
    void hydrateCodeBlocks(root, isCancelled, codeRoots);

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

    const paint = () => {
      if (!cancelled) void renderMermaid(root, document.documentElement.classList.contains('dark'), isCancelled);
    };
    paint();

    const observer = new MutationObserver(() => paint());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const isFreshFence = (n: Node) =>
      n instanceof HTMLElement &&
      (n.matches('pre.shiki, pre.mermaid') || n.querySelector('pre.shiki, pre.mermaid') !== null);
    const contentObserver = new MutationObserver((records) => {
      if (records.some((r) => [...r.addedNodes].some(isFreshFence))) {
        void hydrateCodeBlocks(root, isCancelled, codeRoots);
        paint();
      }
    });
    contentObserver.observe(root, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      if (onClick) root.removeEventListener('click', onClick, true);
      observer.disconnect();
      contentObserver.disconnect();
      queueMicrotask(() => {
        for (const r of codeRoots) r.unmount();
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

const MERMAID_FALLBACK_DARK = {
  background: '#1e1e1e',
  mainBkg: '#2d2d2d',
  secondaryColor: '#1a1a1a',
  clusterBkg: '#262626',
  primaryTextColor: '#f5f5f5',
  lineColor: '#aaaaaa',
  primaryBorderColor: '#555555',
  clusterBorder: '#444444',
};

const MERMAID_FALLBACK_LIGHT = {
  background: '#ffffff',
  mainBkg: '#f4f4f4',
  secondaryColor: '#eeeeee',
  clusterBkg: '#f8f8f8',
  primaryTextColor: '#111111',
  lineColor: '#777777',
  primaryBorderColor: '#cccccc',
  clusterBorder: '#dddddd',
};

let mermaidSeq = 0;

async function hydrateCodeBlocks(root: HTMLElement, isCancelled: () => boolean, roots: Root[]): Promise<void> {
  const blocks = [...root.querySelectorAll<HTMLPreElement>('pre.shiki')].filter(
    (pre) => !pre.closest('[data-code-block]'),
  );
  if (blocks.length === 0) return;

  const [{ createRoot }, { CodeBlock }] = await Promise.all([
    import('react-dom/client'),
    import('@cloudvoyant/helical-react/code-block'),
  ]);
  if (isCancelled()) return;

  for (const pre of blocks) {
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

function resolveCssTokenHex(varName: string, fallback: string): string {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    if (!raw) return fallback;
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) return fallback;
    ctx.fillStyle = raw;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (a === 0) return fallback;
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
  } catch {
    return fallback;
  }
}

function resolveMermaidThemeVariables(dark: boolean): Record<string, string> {
  const fb = dark ? MERMAID_FALLBACK_DARK : MERMAID_FALLBACK_LIGHT;
  const background = resolveCssTokenHex('--background', fb.background);
  const card = resolveCssTokenHex('--card', fb.mainBkg);
  const secondary = resolveCssTokenHex('--secondary', fb.secondaryColor);
  const muted = resolveCssTokenHex('--muted', fb.clusterBkg);
  const foreground = resolveCssTokenHex('--foreground', fb.primaryTextColor);
  const mutedForeground = resolveCssTokenHex('--muted-foreground', fb.lineColor);
  const primary = resolveCssTokenHex('--primary', fb.primaryBorderColor);
  const border = resolveCssTokenHex('--border', fb.clusterBorder);

  return {
    darkMode: String(dark),
    background,
    mainBkg: card,
    primaryColor: card,
    primaryTextColor: foreground,
    primaryBorderColor: primary,
    nodeBorder: primary,
    lineColor: mutedForeground,
    secondaryColor: secondary,
    secondaryTextColor: foreground,
    secondaryBorderColor: border,
    tertiaryColor: muted,
    tertiaryTextColor: foreground,
    tertiaryBorderColor: border,
    clusterBkg: muted,
    clusterBorder: border,
    edgeLabelBackground: background,
    textColor: foreground,
    titleColor: foreground,
    actorBkg: card,
    actorBorder: primary,
    actorTextColor: foreground,
    actorLineColor: border,
    signalColor: mutedForeground,
    signalTextColor: foreground,
    labelBoxBkgColor: card,
    labelBoxBorderColor: border,
    labelTextColor: foreground,
    noteBkgColor: secondary,
    noteBorderColor: border,
    noteTextColor: foreground,
  };
}

async function renderMermaid(root: HTMLElement, dark: boolean, isCancelled: () => boolean): Promise<void> {
  const fresh = [...root.querySelectorAll<HTMLElement>('pre.mermaid')].map((el) => ({
    el,
    src: el.textContent ?? '',
    rendered: false,
  }));
  const existing = [...root.querySelectorAll<HTMLElement>('[data-mermaid-src]')].map((el) => ({
    el,
    src: el.getAttribute('data-mermaid-src') ?? '',
    rendered: true,
  }));
  const targets = [...fresh, ...existing];
  if (targets.length === 0) return;

  const mermaid = (await import('mermaid')).default;
  if (isCancelled()) return;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'loose',
    theme: 'base',
    themeVariables: resolveMermaidThemeVariables(dark),
  });

  for (const t of targets) {
    try {
      const { svg } = await mermaid.render(`wiki-mmd-${Date.now()}-${mermaidSeq++}`, t.src);
      if (isCancelled()) return;
      if (t.rendered) {
        t.el.innerHTML = svg;
      } else {
        const div = document.createElement('div');
        div.className = 'not-prose my-4 flex justify-center overflow-x-auto [&>svg]:max-w-full';
        div.setAttribute('data-mermaid-src', t.src);
        div.innerHTML = svg;
        t.el.replaceWith(div);
      }
    } catch {
      /* invalid diagram — leave the source block as-is */
    }
  }
}

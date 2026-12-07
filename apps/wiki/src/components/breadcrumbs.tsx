import { Link, useRouterState } from '@tanstack/react-router';
import { Breadcrumbs as UiBreadcrumbs, type BreadcrumbItem } from '@diffwiki/ui';
import { resolvePath } from '@/lib/resolve-path';
import type { CollectionTree } from '@/lib/types';

// api -------------------------------------------------------------------------

export function Breadcrumbs({ tree }: { tree: CollectionTree[] }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const crumbs = buildCrumbs(tree, pathname);
  if (crumbs.length === 0) return null;

  const collName = crumbs[0]?.coll ?? '';
  const items: BreadcrumbItem[] = crumbs.map((c, i) => {
    const isLast = i === crumbs.length - 1;
    const splat = crumbSplat(c, `/${collName}/`);
    return {
      label: c.label,
      href: !isLast && splat !== undefined ? `${collName}::${splat}` : undefined,
    };
  });

  return (
    <UiBreadcrumbs
      items={items}
      renderLink={({ href, className, children }) => {
        const sep = href.indexOf('::');
        const coll = sep >= 0 ? href.slice(0, sep) : collName;
        const splat = sep >= 0 ? href.slice(sep + 2) : '';
        return (
          <Link to="/$coll/$" params={{ coll, _splat: splat }} className={className}>
            {children}
          </Link>
        );
      }}
    />
  );
}

// helpers ---------------------------------------------------------------------

interface Crumb {
  label: string;
  coll?: string;
  path?: string;
}

function buildCrumbs(tree: CollectionTree[], pathname: string): Crumb[] {
  const r = resolvePath(tree, pathname);
  if (!r) return [];
  if (!r.collection) return [{ label: r.collName }];
  const collLabel = r.collection.title ?? r.collName;
  return [{ label: collLabel, coll: r.collName }, ...r.chain.map((n) => ({ label: n.title ?? n.name, path: n.path }))];
}

function crumbSplat(c: Crumb, prefix: string): string | undefined {
  if (c.coll) return '';
  if (!c.path) return undefined;
  return c.path.startsWith(prefix) ? c.path.slice(prefix.length) : c.path.replace(/^\//, '');
}

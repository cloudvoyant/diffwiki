import { useCallback, useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowDown, GitBranch } from 'lucide-react';
import { NavTree as UiNavTree, type NavTreeNode } from '@diffwiki/ui';
import type { TreeNode } from '../lib/types';
import { AudienceIcon } from './audience-badge';
import { DraftMark } from './draft-mark';

// api -------------------------------------------------------------------------

const EXPANDED_STORAGE_KEY = 'diffwiki:nav-expanded';

export function GitBadge({ branch, behind }: { branch: string; behind?: number }) {
  return (
    <span className="ml-1.5 inline-flex shrink-0 items-center gap-1 text-[0.6875rem] font-normal text-muted-foreground">
      <span className="inline-flex items-center gap-0.5" title={`branch: ${branch}`}>
        <GitBranch className="size-3" aria-hidden="true" />
        {branch}
      </span>
      {behind !== undefined && behind > 0 && (
        <span
          className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-500"
          title={`${behind} behind remote`}
        >
          <ArrowDown className="size-3" aria-hidden="true" />
          {behind}
        </span>
      )}
    </span>
  );
}

export function NavTree({ nodes }: { nodes: TreeNode[] }) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setExpandedIds(readExpandedIds());
  }, []);

  const handleToggleExpand = useCallback((id: string, open: boolean) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (open) next.add(id);
      else next.delete(id);
      writeExpandedIds(next);
      return next;
    });
  }, []);

  if (nodes.length === 0) return null;
  const uiNodes = nodes.map((node) => toNavTreeNode(node, { audienceHidden: false, draftAncestor: false }));
  return (
    <UiNavTree
      nodes={uiNodes}
      expandedIds={expandedIds}
      onToggleExpand={handleToggleExpand}
      renderLink={({ href, className, style, onClick, children }) => (
        <Link
          to={href}
          activeOptions={{ exact: true }}
          activeProps={{ 'aria-current': 'page' }}
          className={className}
          style={style}
          onClick={onClick}
        >
          {children}
        </Link>
      )}
    />
  );
}

// helpers ---------------------------------------------------------------------

interface Inherit {
  audienceHidden: boolean;
  draftAncestor: boolean;
}

function readExpandedIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = sessionStorage.getItem(EXPANDED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    /* storage unavailable */
  }
  return new Set();
}

function writeExpandedIds(ids: ReadonlySet<string>): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(EXPANDED_STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    /* storage unavailable */
  }
}

function toNavTreeNode(node: TreeNode, inherit: Inherit): NavTreeNode {
  const showLock = !inherit.audienceHidden && (node.audience === 'private' || node.audience === 'system');
  const showDraft = node.status === 'draft' || inherit.draftAncestor;
  const nextInherit: Inherit = {
    audienceHidden: inherit.audienceHidden || node.audience === 'private' || node.audience === 'system',
    draftAncestor: inherit.draftAncestor || node.status === 'draft',
  };

  return {
    id: node.name + (node.path ?? ''),
    label: node.title ?? node.name,
    href: node.path ?? '/',
    badge: (
      <>
        {node.meta?.branch && <GitBadge branch={node.meta.branch} behind={node.meta.behind} />}
        {showLock && <AudienceIcon audience={node.audience} />}
      </>
    ),
    trailing: showDraft ? <DraftMark variant="dot" className="shrink-0 self-center" /> : undefined,
    children: node.children?.map((child) => toNavTreeNode(child, nextInherit)),
  };
}

import { Link } from '@tanstack/react-router';
import { ArrowDown, GitBranch } from 'lucide-react';
import { NavTree as UiNavTree, type NavTreeNode } from '@diffwiki/ui';
import type { TreeNode } from '../lib/types';
import { AudienceIcon } from './audience-badge';
import { DraftMark } from './draft-mark';

// api -------------------------------------------------------------------------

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
  if (nodes.length === 0) return null;
  const uiNodes = nodes.map((node) => toNavTreeNode(node, { audienceHidden: false, draftAncestor: false }));
  return (
    <UiNavTree
      nodes={uiNodes}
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

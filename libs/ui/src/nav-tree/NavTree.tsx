import { useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { SidebarMenu, SidebarMenuItem, SidebarMenuSub } from '@cloudvoyant/helical-react';
import { cn } from '@cloudvoyant/helical-ui';
import { navTreeStyles } from './styles';
import type { NavTreeLinkProps, NavTreeNode, NavTreeProps } from './types';

// types -----------------------------------------------------------------------

export type { NavTreeLinkProps, NavTreeNode, NavTreeProps } from './types';

// api -------------------------------------------------------------------------

const BASE_PL_REM = 0.5;
const INDENT_REM = 0.75;
const CARET_REM = 1.125;

export function NavTree({
  nodes,
  renderLink = defaultRenderLink,
  expandedIds,
  onToggleExpand,
  className,
}: NavTreeProps) {
  if (nodes.length === 0) return null;
  return (
    <SidebarMenu className={cn(navTreeStyles.menu, className)}>
      {nodes.map((node) => (
        <TreeRow
          key={node.id}
          node={node}
          depth={0}
          renderLink={renderLink}
          expandedIds={expandedIds}
          onToggleExpand={onToggleExpand}
        />
      ))}
    </SidebarMenu>
  );
}

// helpers ---------------------------------------------------------------------

function defaultRenderLink({ href, className, style, onClick, children }: NavTreeLinkProps) {
  return (
    <a href={href} className={className} style={style} onClick={onClick}>
      {children}
    </a>
  );
}

function TreeRow({
  node,
  depth,
  renderLink,
  expandedIds,
  onToggleExpand,
}: {
  node: NavTreeNode;
  depth: number;
  renderLink: (props: NavTreeLinkProps) => ReactNode;
  expandedIds?: ReadonlySet<string>;
  onToggleExpand?: (id: string, open: boolean) => void;
}) {
  const isBranch = Array.isArray(node.children) && (node.children.length > 0 || !node.href);
  return isBranch ? (
    <BranchRow
      node={node}
      depth={depth}
      renderLink={renderLink}
      expandedIds={expandedIds}
      onToggleExpand={onToggleExpand}
    />
  ) : (
    <LeafRow node={node} depth={depth} renderLink={renderLink} />
  );
}

function RowContent({ node }: { node: NavTreeNode }) {
  return (
    <>
      <span className={navTreeStyles.labelWrap}>
        <span className={navTreeStyles.label}>{node.label}</span>
        {node.badge}
      </span>
      {node.trailing}
    </>
  );
}

function BranchRow({
  node,
  depth,
  renderLink,
  expandedIds,
  onToggleExpand,
}: {
  node: NavTreeNode;
  depth: number;
  renderLink: (props: NavTreeLinkProps) => ReactNode;
  expandedIds?: ReadonlySet<string>;
  onToggleExpand?: (id: string, open: boolean) => void;
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = expandedIds !== undefined;
  const open = isControlled ? expandedIds.has(node.id) : uncontrolledOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    onToggleExpand?.(node.id, next);
  };

  return (
    <SidebarMenuItem>
      <div className={navTreeStyles.row}>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Collapse' : 'Expand'}
          onClick={() => setOpen(!open)}
          className={navTreeStyles.toggle}
          style={{ marginLeft: `${BASE_PL_REM + depth * INDENT_REM}rem` }}
        >
          <ChevronRight aria-hidden="true" className={cn(navTreeStyles.caret, open && navTreeStyles.caretOpen)} />
        </button>
        {renderLink({
          href: node.href ?? '/',
          className: navTreeStyles.link,
          onClick: () => setOpen(true),
          children: <RowContent node={node} />,
        })}
      </div>
      {open && (
        <SidebarMenuSub className={navTreeStyles.sub}>
          {(node.children ?? []).map((child) => (
            <TreeRow
              key={child.id}
              node={child}
              depth={depth + 1}
              renderLink={renderLink}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
            />
          ))}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  );
}

function LeafRow({
  node,
  depth,
  renderLink,
}: {
  node: NavTreeNode;
  depth: number;
  renderLink: (props: NavTreeLinkProps) => ReactNode;
}) {
  const style: CSSProperties = { paddingLeft: `${BASE_PL_REM + depth * INDENT_REM + CARET_REM}rem` };
  return (
    <SidebarMenuItem>
      <div className={navTreeStyles.row}>
        {renderLink({
          href: node.href ?? '/',
          className: navTreeStyles.link,
          style,
          children: <RowContent node={node} />,
        })}
      </div>
    </SidebarMenuItem>
  );
}

import type { CSSProperties, ReactNode } from 'react';

// types -----------------------------------------------------------------------

export interface NavTreeNode {
  id: string;
  label: string;
  href?: string;
  badge?: ReactNode;
  trailing?: ReactNode;
  children?: NavTreeNode[];
}

export interface NavTreeLinkProps {
  href: string;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  children: ReactNode;
}

export interface NavTreeProps {
  nodes: NavTreeNode[];
  renderLink?: (props: NavTreeLinkProps) => ReactNode;
  className?: string;
}

import type { ReactNode } from 'react';

// types -----------------------------------------------------------------------

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  renderLink?: (props: BreadcrumbLinkProps) => ReactNode;
  className?: string;
}

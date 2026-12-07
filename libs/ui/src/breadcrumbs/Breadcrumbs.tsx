import { Fragment } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@cloudvoyant/helical-ui';
import { breadcrumbsStyles } from './styles';
import type { BreadcrumbLinkProps, BreadcrumbsProps } from './types';

// types -----------------------------------------------------------------------

export type { BreadcrumbItem, BreadcrumbLinkProps, BreadcrumbsProps } from './types';

// api -------------------------------------------------------------------------

export function Breadcrumbs({ items, renderLink = defaultRenderLink, className }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn(breadcrumbsStyles.nav, className)}>
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        const isLink = !isLast && Boolean(item.href);
        return (
          <Fragment key={`${i}-${item.label}`}>
            {i > 0 && <ChevronRight className={breadcrumbsStyles.separator} aria-hidden />}
            {isLink && item.href ? (
              renderLink({
                href: item.href,
                className: breadcrumbsStyles.link,
                children: item.label,
              })
            ) : (
              <span
                className={cn(breadcrumbsStyles.label, isLast && breadcrumbsStyles.current)}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}

// helpers ---------------------------------------------------------------------

function defaultRenderLink({ href, className, children }: BreadcrumbLinkProps) {
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

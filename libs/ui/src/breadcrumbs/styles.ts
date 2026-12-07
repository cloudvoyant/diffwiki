// api -------------------------------------------------------------------------

export const breadcrumbsStyles = {
  nav: 'flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-sm text-muted-foreground',
  separator: 'size-3.5 shrink-0 opacity-50',
  link: 'shrink-0 whitespace-nowrap transition-colors hover:text-foreground',
  label: 'truncate whitespace-nowrap',
  current: 'font-medium text-foreground',
} as const;

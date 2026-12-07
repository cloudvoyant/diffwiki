// api -------------------------------------------------------------------------

export const navTreeStyles = {
  menu: 'gap-0 px-0',
  row: 'group/row relative flex w-full items-start text-[0.8125rem] text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground has-[[aria-current=page]]:bg-accent has-[[aria-current=page]]:font-medium has-[[aria-current=page]]:text-foreground',
  toggle:
    'mt-1.5 mr-0.5 flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground/70 transition-colors hover:text-foreground',
  caret: 'size-3 transition-transform duration-200',
  caretOpen: 'rotate-90',
  link: 'flex min-h-6 w-full min-w-0 items-start gap-1.5 py-1.5 pr-2',
  labelWrap: 'flex min-w-0 flex-1 flex-wrap items-baseline gap-x-1.5',
  label: 'min-w-0 whitespace-normal leading-tight line-clamp-2',
  sub: 'm-0 min-w-0 translate-x-0 flex-col gap-0 border-0 p-0',
} as const;

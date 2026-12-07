// api -------------------------------------------------------------------------

export const cyclingTextStyles = {
  container:
    'relative inline-grid align-baseline transition-[width] duration-200 ease-out [clip-path:inset(-0.06em_-120px)]',
  outgoing: 'w-max [grid-area:1/1] whitespace-nowrap justify-self-start',
  incoming: 'w-max [grid-area:1/1] whitespace-nowrap justify-self-start motion-reduce:animate-none',
} as const;

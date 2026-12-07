import { Badge } from '@cloudvoyant/helical-react';
import { cn } from '@/lib/utils';

// types -----------------------------------------------------------------------

export interface DraftMarkProps {
  variant?: 'label' | 'dot';
  className?: string;
}

// api -------------------------------------------------------------------------

export function DraftMark({ variant = 'label', className }: DraftMarkProps) {
  if (variant === 'dot') {
    return (
      <span
        role="img"
        aria-label="Draft"
        title="Draft — not yet published"
        className={cn('inline-block size-1.5 shrink-0 rounded-full bg-info', className)}
      />
    );
  }

  return (
    <Badge
      variant="subtle"
      color="info"
      size="sm"
      title="Draft — not yet published"
      className={cn('shrink-0 font-semibold no-underline hover:no-underline', className)}
    >
      Draft
    </Badge>
  );
}

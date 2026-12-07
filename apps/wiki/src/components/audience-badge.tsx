import { Globe, Lock, Shield } from 'lucide-react';
import { Badge } from '@cloudvoyant/helical-react';
import { cn } from '@/lib/utils';
import type { Audience } from '@/lib/types';

// api -------------------------------------------------------------------------

export function AudienceBadge({ audience = 'public', className }: { audience?: Audience; className?: string }) {
  const { Icon, label, hint } = META[audience] ?? META.public;
  return (
    <Badge
      variant="outline"
      title={hint}
      className={cn('gap-1 border-muted-foreground/30 font-normal text-muted-foreground', className)}
    >
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}

export function AudienceIcon({ audience, className }: { audience?: Audience; className?: string }) {
  if (audience !== 'private' && audience !== 'system') return null;
  const { Icon, label, hint } = META[audience];
  return (
    <span
      role="img"
      aria-label={label}
      title={hint}
      className={cn('ml-1.5 inline-flex shrink-0 items-center text-muted-foreground/70', className)}
    >
      <Icon className="size-3" aria-hidden />
    </span>
  );
}

// helpers ---------------------------------------------------------------------

const META = {
  public: { Icon: Globe, label: 'Public', hint: 'Public — published to the static site' },
  private: { Icon: Lock, label: 'Private', hint: 'Private — never published to the static site' },
  system: { Icon: Shield, label: 'System', hint: 'System — diffwiki-internal; hidden unless showSystem is enabled' },
} as const;

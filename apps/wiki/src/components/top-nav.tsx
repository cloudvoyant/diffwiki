import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Button, useSidebar } from '@cloudvoyant/helical-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { PageStatusIndicator } from '@/components/page-status-indicator';
import { cn } from '@/lib/utils';
import type { CollectionTree } from '@/lib/types';

// api -------------------------------------------------------------------------

export function TopNav({ tree }: { tree: CollectionTree[] }) {
  const { state, isMobile } = useSidebar();
  const openOnDesktop = !isMobile && state === 'expanded';
  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex h-[var(--nav-h)] items-center gap-3 border-b bg-background px-2.5 pr-5 transition-[padding-left] duration-200 ease-linear',
        openOnDesktop && 'min-[84rem]:pl-[calc(var(--sidebar-width)+1rem)]',
      )}
    >
      <SidebarToggle />
      <div className="hidden min-w-0 flex-1 md:flex">
        <Breadcrumbs tree={tree} />
      </div>
      <div className="ml-auto flex shrink-0 items-center md:ml-0">
        <PageStatusIndicator tree={tree} />
      </div>
    </header>
  );
}

// helpers ---------------------------------------------------------------------

function SidebarToggle() {
  const { toggleSidebar, state, isMobile, openMobile } = useSidebar();
  const isOpen = isMobile ? openMobile : state === 'expanded';
  const Icon = isOpen ? PanelLeftClose : PanelLeftOpen;
  return (
    <Button
      variant="text"
      color="secondary"
      size="icon"
      onClick={toggleSidebar}
      aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
      className="-ml-1 size-9 shrink-0 text-muted-foreground hover:text-foreground"
    >
      <Icon className="size-5" />
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  );
}

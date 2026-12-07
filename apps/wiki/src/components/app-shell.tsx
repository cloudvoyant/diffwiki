import type { ReactNode } from 'react';
import { SidebarInset, SidebarProvider } from '@cloudvoyant/helical-react';
import { AppSidebar } from '@/components/app-sidebar';
import { TopNav } from '@/components/top-nav';
import { SiteFooter } from '@/components/site-footer';
import type { CollectionTree, SiteConfig } from '@/lib/types';

// types -----------------------------------------------------------------------

export interface AppShellProps {
  tree: CollectionTree[];
  site?: SiteConfig;
  children: ReactNode;
}

// api -------------------------------------------------------------------------

export function AppShell({ tree, site, children }: AppShellProps) {
  return (
    <SidebarProvider defaultOpen>
      <AppSidebar tree={tree} site={site} />
      <SidebarInset className="min-w-0">
        <TopNav tree={tree} />
        <div className="flex min-h-[calc(100svh-var(--nav-h))] flex-col">
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter copyright={site?.copyright} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

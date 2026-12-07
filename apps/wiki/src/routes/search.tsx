import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { Badge, Button, Popover, PopoverContent, PopoverTrigger } from '@cloudvoyant/helical-react';
import { loadCollections, loadSearch, loadSearchModes } from '../lib/data-source';
import { PageLayout } from '../components/page-layout';
import { SearchBox } from '../components/search-box';
import { InspectChunk } from '../components/inspect-chunk';
import { cn } from '../lib/utils';
import type { CollectionInfo, SearchResultItem } from '../lib/types';
import type { SearchMode } from 'diffwiki-core';

export const Route = createFileRoute('/search')({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s.q === 'string' ? s.q : '',
    c: typeof s.c === 'string' ? s.c : undefined,
    engine: typeof s.engine === 'string' ? s.engine : undefined,
    type: typeof s.type === 'string' ? s.type : undefined,
  }),
  loaderDeps: ({ search }) => ({
    q: search.q,
    c: search.c,
    engine: search.engine,
    type: search.type,
  }),
  loader: async ({ deps }) => {
    const [search, collections, searchModes] = await Promise.all([
      loadSearch({ q: deps.q, c: deps.c, engine: deps.engine, type: deps.type }),
      loadCollections(),
      loadSearchModes(),
    ]);
    return { search, collections, modes: searchModes.modes, defaultMode: searchModes.default };
  },
  component: SearchComponent,
  pendingComponent: SearchPending,
  pendingMs: 150,
});

function formatDuration(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
}

function SearchPending() {
  return (
    <PageLayout>
      <div className="flex w-full max-w-3xl flex-col gap-6">
        <SearchBox autoFocus placeholder="Search" />
        <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground" role="status" aria-live="polite">
          <span
            className="inline-block size-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent"
            aria-hidden
          />
          Searching…
        </div>
      </div>
    </PageLayout>
  );
}

function SearchComponent() {
  const loader = Route.useLoaderData();
  const { collections, modes, defaultMode } = loader;
  const params = Route.useSearch();
  const navigate = Route.useNavigate();
  const [collMenuOpen, setCollMenuOpen] = useState(false);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);

  const isStatic = import.meta.env.VITE_DIFFWIKI_STATIC === '1';
  const [clientSearch, setClientSearch] = useState(loader.search);
  useEffect(() => {
    if (!isStatic) return;
    let cancelled = false;
    void loadSearch({ q: params.q, c: params.c }).then((r) => {
      if (!cancelled) setClientSearch(r);
    });
    return () => {
      cancelled = true;
    };
  }, [isStatic, params.q, params.c]);
  const search = isStatic ? clientSearch : loader.search;

  const currentModeKey =
    params.engine && params.type ? `${params.engine}:${params.type}` : `${defaultMode.engine}:${defaultMode.type}`;

  const handleModeChange = (value: string) => {
    const colonIdx = value.indexOf(':');
    const engine = colonIdx >= 0 ? value.slice(0, colonIdx) : value;
    const type = colonIdx >= 0 ? value.slice(colonIdx + 1) : '';
    setModeMenuOpen(false);
    void navigate({
      to: '/search',
      search: (prev) => ({ ...prev, engine: engine || undefined, type: type || undefined }),
    });
  };

  const q = search.q.trim();

  const selectedCollection = params.c ? collections.find((c: CollectionInfo) => c.name === params.c) : undefined;
  const collectionLabel = selectedCollection ? (selectedCollection.title ?? selectedCollection.name) : params.c;
  const currentMode = modes.find((m: SearchMode) => `${m.plugin}:${m.type}` === currentModeKey);
  const defaultModeKey = `${defaultMode.engine}:${defaultMode.type}`;
  const isNonDefaultMode = currentModeKey !== defaultModeKey;

  const clearCollection = () => {
    setCollMenuOpen(false);
    void navigate({ to: '/search', search: (prev) => ({ ...prev, c: undefined }) });
  };
  const clearMode = () =>
    void navigate({ to: '/search', search: (prev) => ({ ...prev, engine: undefined, type: undefined }) });

  const pills =
    params.c || isNonDefaultMode ? (
      <>
        {params.c && (
          <Badge variant="subtle" color="secondary" className="gap-1 pr-1">
            {collectionLabel}
            <button
              type="button"
              aria-label={`Remove collection filter ${collectionLabel}`}
              onClick={clearCollection}
              className="flex size-3.5 items-center justify-center rounded-full hover:bg-foreground/10"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </Badge>
        )}
        {isNonDefaultMode && currentMode && (
          <Badge variant="subtle" color="secondary" className="gap-1 pr-1">
            {currentMode.label}
            <button
              type="button"
              aria-label={`Remove search mode ${currentMode.label}`}
              onClick={clearMode}
              className="flex size-3.5 items-center justify-center rounded-full hover:bg-foreground/10"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </Badge>
        )}
      </>
    ) : undefined;

  return (
    <PageLayout>
      <div className="flex w-full max-w-3xl flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-48 flex-1">
            <SearchBox autoFocus placeholder="Search" leading={pills} />
          </div>

          <Popover
            open={collMenuOpen}
            onOpenChange={(d) => setCollMenuOpen(d.open)}
            positioning={{ placement: 'bottom-end' }}
          >
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="shrink-0" aria-label="Filter by collection">
                {collectionLabel ?? 'All collections'}
                <ChevronDown className="size-4 opacity-60" aria-hidden="true" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-1" role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={clearCollection}
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
              >
                <Check className={cn('size-4', params.c ? 'opacity-0' : 'opacity-100')} aria-hidden="true" />
                All collections
              </button>
              {collections.map((c: CollectionInfo) => (
                <button
                  key={c.name}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setCollMenuOpen(false);
                    void navigate({ to: '/search', search: (prev) => ({ ...prev, c: c.name }) });
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  <Check
                    className={cn('size-4', params.c === c.name ? 'opacity-100' : 'opacity-0')}
                    aria-hidden="true"
                  />
                  {c.title ?? c.name}
                </button>
              ))}
            </PopoverContent>
          </Popover>

          {modes.length > 0 && (
            <Popover
              open={modeMenuOpen}
              onOpenChange={(d) => setModeMenuOpen(d.open)}
              positioning={{ placement: 'bottom-end' }}
            >
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="shrink-0" aria-label="Search mode">
                  {currentMode?.label ?? currentModeKey}
                  <ChevronDown className="size-4 opacity-60" aria-hidden="true" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-1" role="menu">
                {modes.map((m: SearchMode) => {
                  const key = `${m.plugin}:${m.type}`;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="menuitem"
                      onClick={() => handleModeChange(key)}
                      className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                    >
                      <Check
                        className={cn('size-4', currentModeKey === key ? 'opacity-100' : 'opacity-0')}
                        aria-hidden="true"
                      />
                      {m.label}
                    </button>
                  );
                })}
              </PopoverContent>
            </Popover>
          )}
        </div>

        {q !== '' && search.engineError && (
          <p className="text-xs text-muted-foreground" role="status" data-testid="search-engine-error">
            Search engine failed ({search.engineError}) — showing native results.
          </p>
        )}

        {q === '' ? (
          <p className="text-sm text-muted-foreground">Search from the bar above to find articles.</p>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-muted-foreground" data-testid="search-meta">
              {search.results.length} result{search.results.length === 1 ? '' : 's'} for &ldquo;{q}&rdquo; ·{' '}
              {formatDuration(search.tookMs)}
            </p>
            {search.results.length === 0 ? (
              <p className="text-sm text-muted-foreground">No results for &ldquo;{q}&rdquo;.</p>
            ) : (
              <ul data-testid="search-results" className="flex flex-col divide-y divide-border">
                {search.results.map((r: SearchResultItem) => (
                  <li key={`${r.coll}/${r.slug}`} className="relative py-3" data-collection={r.coll}>
                    <Link
                      to="/$coll/$"
                      params={{ coll: r.coll, _splat: r.slug }}
                      className={cn('group block pr-8 focus:outline-none')}
                    >
                      <span className="flex items-baseline gap-2">
                        <span className="text-base font-medium text-foreground group-hover:underline">{r.title}</span>
                        {typeof r.score === 'number' && (
                          <span
                            className="shrink-0 font-mono text-xs text-muted-foreground/70 tabular-nums"
                            title="Relevance score (scale is mode-dependent)"
                          >
                            {r.score.toFixed(2)}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {r.coll}/{r.slug}
                      </span>
                      {r.snippet && (
                        <span className="mt-1 block text-sm text-muted-foreground line-clamp-2">{r.snippet}</span>
                      )}
                    </Link>
                    {r.rawChunk && (
                      <div className="absolute right-0 top-3">
                        <InspectChunk result={r} engineLabel={currentMode?.label ?? search.engine ?? 'search'} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
}

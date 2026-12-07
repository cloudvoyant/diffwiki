import { createFileRoute, notFound } from '@tanstack/react-router';
import { Badge } from '@cloudvoyant/helical-react';
import { TableOfContents } from '@diffwiki/ui';
import { loadPage } from '../lib/data-source';
import { ArticleBody } from '../components/article-body';
import { KnowledgeGraph } from '../components/knowledge-graph';
import { DirListing } from '../components/dir-listing';
import { PageLayout } from '../components/page-layout';

export const Route = createFileRoute('/$coll/$')({
  loader: async ({ params }) => {
    const page = await loadPage(params.coll, params._splat ?? '');
    if (!page) throw notFound();
    return page;
  },
  component: CollectionDocPage,
});

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function CollectionDocPage() {
  const page = Route.useLoaderData();

  if (page.kind === 'listing') {
    return (
      <PageLayout>
        <DirListing title={page.title} entries={page.entries} />
      </PageLayout>
    );
  }

  const tocItems = page.toc.map((item) => ({
    value: item.slug,
    label: item.text,
    depth: item.depth,
  }));

  return (
    <PageLayout
      aside={
        <>
          <KnowledgeGraph graph={page.graph} />
          <TableOfContents items={tocItems} />
        </>
      }
    >
      <h1 className="mb-3 text-3xl font-bold tracking-tight">{page.title}</h1>

      {page.updated && <p className="mb-4 text-xs text-muted-foreground">Updated {formatDate(page.updated)}</p>}

      {page.tags.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {page.tags.map((tag) => (
            <Badge key={tag} variant="subtle" color="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <ArticleBody key={`${page.coll}/${page.slug}`} html={page.html} />
    </PageLayout>
  );
}

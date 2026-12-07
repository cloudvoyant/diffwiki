import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Maximize2 } from 'lucide-react';
import { ForceGraph, type ForceGraphNode } from '@diffwiki/ui';
import { GraphOverlay } from './graph-overlay';
import { DEFAULT_GRAPH_MODE, deriveGraphView, toGraphMode, type GraphMode } from '../lib/graph-view';
import type { LocalGraph } from '../lib/types';

// types -----------------------------------------------------------------------

export interface KnowledgeGraphProps {
  graph: LocalGraph;
}

// api -------------------------------------------------------------------------

export function KnowledgeGraph({ graph }: KnowledgeGraphProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<GraphMode>(readStoredMode);

  useEffect(() => {
    try {
      window.localStorage.setItem(MODE_KEY, mode);
    } catch {
      /* private mode / storage disabled */
    }
  }, [mode]);

  const view = useMemo(() => deriveGraphView({ nodes: graph.nodes, edges: graph.edges }, mode), [graph, mode]);
  const nodeMap = useMemo(() => new Map(view.nodes.map((n) => [n.id, n])), [view.nodes]);
  const uiNodes: ForceGraphNode[] = useMemo(
    () => view.nodes.map((n) => ({ id: n.id, label: n.title, kind: n.kind === 'tag' ? 'tag' : 'page' })),
    [view.nodes],
  );

  const handleSelectNode = useCallback(
    (node: ForceGraphNode) => {
      const target = nodeMap.get(node.id);
      if (!target || target.kind === 'tag') return;
      void navigate({ to: '/$coll/$', params: { coll: target.coll, _splat: target.slug } });
    },
    [navigate, nodeMap],
  );

  return (
    <div className="group relative mb-6">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open knowledge graph"
        className="block w-full overflow-hidden rounded-lg border border-border bg-background transition-colors hover:bg-muted/40"
      >
        {uiNodes.length > 0 ? (
          <ForceGraph
            nodes={uiNodes}
            edges={view.edges}
            focus={graph.focus}
            width={256}
            height={180}
            onSelectNode={handleSelectNode}
          />
        ) : (
          <div className="flex h-[180px] items-center justify-center px-3 text-center text-xs text-muted-foreground">
            No links on this page yet.
          </div>
        )}
      </button>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="absolute right-1.5 top-1.5 rounded-md bg-background/70 p-1 text-muted-foreground opacity-0 backdrop-blur-sm transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring group-hover:opacity-100"
        aria-label="Expand knowledge graph"
      >
        <Maximize2 className="size-3.5" />
      </button>
      <GraphOverlay open={open} onOpenChange={setOpen} focus={graph.focus} mode={mode} onModeChange={setMode} />
    </div>
  );
}

// helpers ---------------------------------------------------------------------

const MODE_KEY = 'diffwiki:graph-mode';

function readStoredMode(): GraphMode {
  if (typeof window === 'undefined') return DEFAULT_GRAPH_MODE;
  return toGraphMode(window.localStorage.getItem(MODE_KEY));
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { LocateFixedIcon, XIcon } from 'lucide-react';
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogDismiss,
  DialogTitle,
} from '@cloudvoyant/helical-react';
import { ForceGraph, type ForceGraphNode } from '@diffwiki/ui';
import { loadGraph } from '../lib/data-source';
import { deriveGraphView, type GraphMode } from '../lib/graph-view';
import type { LinkGraph } from '../lib/types';

// types -----------------------------------------------------------------------

export interface GraphOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  focus?: string;
  mode: GraphMode;
  onModeChange: (mode: GraphMode) => void;
}

// api -------------------------------------------------------------------------

export function GraphOverlay({ open, onOpenChange, focus, mode, onModeChange }: GraphOverlayProps) {
  const navigate = useNavigate();
  const [graph, setGraph] = useState<LinkGraph | null>(null);
  const [size, setSize] = useState({ w: 960, h: 640 });
  const [recenter, setRecenter] = useState(0);
  const obsRef = useRef<ResizeObserver | null>(null);

  const measureRef = useCallback((el: HTMLDivElement | null) => {
    obsRef.current?.disconnect();
    obsRef.current = null;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const obs = new ResizeObserver(measure);
    obs.observe(el);
    obsRef.current = obs;
  }, []);

  useEffect(() => {
    if (!open || graph) return;
    let cancelled = false;
    void loadGraph()
      .then((g) => {
        if (!cancelled) setGraph(g);
      })
      .catch(() => {
        if (!cancelled) setGraph({ nodes: [], edges: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [open, graph]);

  const view = useMemo(() => (graph ? deriveGraphView(graph, mode) : null), [graph, mode]);
  const nodeMap = useMemo(() => new Map((view?.nodes ?? []).map((n) => [n.id, n])), [view]);
  const uiNodes: ForceGraphNode[] = useMemo(
    () => (view?.nodes ?? []).map((n) => ({ id: n.id, label: n.title, kind: n.kind === 'tag' ? 'tag' : 'page' })),
    [view],
  );

  const handleSelectNode = useCallback(
    (node: ForceGraphNode) => {
      const target = nodeMap.get(node.id);
      if (!target || target.kind === 'tag') return;
      onOpenChange(false);
      void navigate({ to: '/$coll/$', params: { coll: target.coll, _splat: target.slug } });
    },
    [navigate, nodeMap, onOpenChange],
  );

  return (
    <Dialog open={open} onOpenChange={(details) => onOpenChange(details.open)}>
      <DialogBackdrop className="bg-black/60" />
      <DialogContent className="relative h-[86vh] w-[92vw] max-w-5xl overflow-hidden rounded-xl border border-border bg-background p-0 shadow-2xl">
        <DialogTitle className="sr-only">Knowledge graph</DialogTitle>
        <DialogDescription className="sr-only">
          Interactive graph of every page and the links between them. Click a node to open that page.
        </DialogDescription>

        <div ref={measureRef} className="absolute inset-0 flex items-center justify-center bg-background">
          {view ? (
            uiNodes.length > 0 ? (
              <ForceGraph
                nodes={uiNodes}
                edges={view.edges}
                focus={focus}
                width={size.w}
                height={size.h}
                labels
                interactive
                recenterSignal={recenter}
                onSelectNode={handleSelectNode}
              />
            ) : (
              <p className="text-sm text-muted-foreground">No links between pages yet.</p>
            )
          ) : (
            <p className="text-sm text-muted-foreground">Loading graph…</p>
          )}
        </div>

        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          <div
            role="radiogroup"
            aria-label="Graph mode"
            className="flex rounded-md border border-border/70 p-0.5 backdrop-blur-sm"
          >
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mode === m.id}
                title={m.hint}
                onClick={() => onModeChange(m.id)}
                className={`rounded px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring ${
                  mode === m.id ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setRecenter((c) => c + 1)}
            title="Recenter on the current page and reset zoom"
            aria-label="Recenter on the current page"
            className="rounded-md p-1 text-muted-foreground backdrop-blur-sm transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <LocateFixedIcon className="size-4" />
          </button>
          <DialogDismiss
            className="rounded-md p-1 text-muted-foreground backdrop-blur-sm transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Close graph"
          >
            <XIcon className="size-4" />
          </DialogDismiss>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// helpers ---------------------------------------------------------------------

const MODES: { id: GraphMode; label: string; hint: string }[] = [
  {
    id: 'proximity',
    label: 'Links',
    hint: 'Draw only hyperlinks; shared tags stay invisible but pull related pages closer',
  },
  { id: 'hubs', label: 'Tags', hint: 'Show each tag as a hub node linking the pages that carry it' },
];

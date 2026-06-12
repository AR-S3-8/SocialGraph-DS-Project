import { useEffect, useRef, useState, useCallback } from "react";
import { Plus, Link2, RotateCcw, MousePointer2, Trash2 } from "lucide-react";

interface PNode { id: number; label: string; x: number; y: number; vx: number; vy: number }
interface PEdge { id: number; a: number; b: number }
type Mode = "select" | "add" | "connect";

const W = 600;
const H = 440;
const NODE_R = 14;

export function PlaygroundGraph() {
  const svgRef = useRef<SVGSVGElement>(null);
  const nodesRef = useRef<PNode[]>([]);
  const edgesRef = useRef<PEdge[]>([]);
  const nextNodeId = useRef(1);
  const nextEdgeId = useRef(1);
  const dragging = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const [mode, setMode] = useState<Mode>("select");
  const [connectFrom, setConnectFrom] = useState<number | null>(null);
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<number | null>(null);
  const [, force] = useState(0);

  const tick = useCallback(() => {
    const nodes = nodesRef.current;
    const edges = edgesRef.current;
    if (nodes.length === 0) {
      rafRef.current = null;
      return;
    }
    // repulsion
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d2 = dx * dx + dy * dy + 0.01;
        const d = Math.sqrt(d2);
        const f = 2000 / d2;
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;
        a.vx -= fx; a.vy -= fy;
        b.vx += fx; b.vy += fy;
        // collision
        const minD = NODE_R * 2 + 4;
        if (d < minD) {
          const overlap = (minD - d) / 2;
          a.x -= (dx / d) * overlap;
          a.y -= (dy / d) * overlap;
          b.x += (dx / d) * overlap;
          b.y += (dy / d) * overlap;
        }
      }
    }
    // springs
    for (const e of edges) {
      const a = nodes.find((n) => n.id === e.a);
      const b = nodes.find((n) => n.id === e.b);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
      const f = (d - 120) * 0.02;
      a.vx += (dx / d) * f;
      a.vy += (dy / d) * f;
      b.vx -= (dx / d) * f;
      b.vy -= (dy / d) * f;
    }
    // center gravity + damping + integrate
    for (const n of nodes) {
      n.vx += (W / 2 - n.x) * 0.002;
      n.vy += (H / 2 - n.y) * 0.002;
      if (dragging.current === n.id) {
        n.vx = 0; n.vy = 0;
        continue;
      }
      n.vx *= 0.82;
      n.vy *= 0.82;
      n.x += n.vx;
      n.y += n.vy;
      n.x = Math.max(NODE_R + 2, Math.min(W - NODE_R - 2, n.x));
      n.y = Math.max(NODE_R + 2, Math.min(H - NODE_R - 2, n.y));
    }
    force((c) => (c + 1) % 1000000);
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const ensureRunning = useCallback(() => {
    if (rafRef.current == null && nodesRef.current.length > 0) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  useEffect(() => () => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
  }, []);

  const svgPoint = (e: React.PointerEvent | PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = (e as PointerEvent).clientX;
    pt.y = (e as PointerEvent).clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const addNodeAtCenter = () => {
    const id = nextNodeId.current++;
    nodesRef.current.push({
      id,
      label: `N${id}`,
      x: W / 2 + (Math.random() - 0.5) * 60,
      y: H / 2 + (Math.random() - 0.5) * 60,
      vx: 0, vy: 0,
    });
    ensureRunning();
    force((c) => c + 1);
  };

  const deleteSelected = () => {
    if (selectedNode != null) {
      nodesRef.current = nodesRef.current.filter((n) => n.id !== selectedNode);
      edgesRef.current = edgesRef.current.filter((e) => e.a !== selectedNode && e.b !== selectedNode);
      setSelectedNode(null);
      setConnectFrom((c) => (c === selectedNode ? null : c));
    } else if (selectedEdge != null) {
      edgesRef.current = edgesRef.current.filter((e) => e.id !== selectedEdge);
      setSelectedEdge(null);
    }
    ensureRunning();
    force((c) => c + 1);
  };

  const onBackgroundDown = (e: React.PointerEvent) => {
    if ((e.target as Element).tagName === "svg" || (e.target as Element).getAttribute("data-bg") === "1") {
      setSelectedNode(null);
      setSelectedEdge(null);
    }
    if (mode !== "add") return;
    const { x, y } = svgPoint(e);
    const id = nextNodeId.current++;
    nodesRef.current.push({ id, label: `N${id}`, x, y, vx: 0, vy: 0 });
    ensureRunning();
    force((c) => c + 1);
  };

  const onNodeDown = (e: React.PointerEvent, id: number) => {
    e.stopPropagation();
    setSelectedEdge(null);
    if (mode === "connect") {
      if (connectFrom === null) {
        setConnectFrom(id);
      } else if (connectFrom !== id) {
        const exists = edgesRef.current.some(
          (e2) => (e2.a === connectFrom && e2.b === id) || (e2.a === id && e2.b === connectFrom),
        );
        if (!exists) {
          edgesRef.current.push({ id: nextEdgeId.current++, a: connectFrom, b: id });
        }
        setConnectFrom(null);
      } else {
        setConnectFrom(null);
      }
      ensureRunning();
      return;
    }
    setSelectedNode(id);
    dragging.current = id;
    ensureRunning();
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragging.current === null) return;
    const { x, y } = svgPoint(e);
    const n = nodesRef.current.find((n) => n.id === dragging.current);
    if (n) { n.x = x; n.y = y; }
  };

  const onPointerUp = () => { dragging.current = null; };

  const onEdgeDown = (e: React.PointerEvent, id: number) => {
    e.stopPropagation();
    setSelectedNode(null);
    setSelectedEdge(id);
  };

  const onEdgeContext = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    edgesRef.current = edgesRef.current.filter((edge) => edge.id !== id);
    setSelectedEdge((s) => (s === id ? null : s));
    force((c) => c + 1);
  };

  // global Delete key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedNode != null || selectedEdge != null) {
          e.preventDefault();
          deleteSelected();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNode, selectedEdge]);

  const reset = () => {
    nodesRef.current = [];
    edgesRef.current = [];
    nextNodeId.current = 1;
    nextEdgeId.current = 1;
    setConnectFrom(null);
    setSelectedNode(null);
    setSelectedEdge(null);
    setMode("select");
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    force((c) => c + 1);
  };

  const nodes = nodesRef.current;
  const edges = edgesRef.current;
  const canDelete = selectedNode != null || selectedEdge != null;

  return (
    <div className="relative w-full h-full">
      <div className="absolute z-10 top-3 left-3 flex flex-wrap gap-1.5">
        <ToolBtn active={mode === "select"} onClick={() => { setMode("select"); setConnectFrom(null); }} icon={MousePointer2} label="Drag" />
        <ToolBtn active={mode === "add"} onClick={() => { setMode("add"); setConnectFrom(null); }} icon={Plus} label="Add" />
        <button
          onClick={addNodeAtCenter}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-card/60 border border-border text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
        >
          <Plus className="h-3 w-3" /> Add node
        </button>
        <ToolBtn active={mode === "connect"} onClick={() => { setMode("connect"); setConnectFrom(null); }} icon={Link2} label="Connect" />
        <button
          onClick={deleteSelected}
          disabled={!canDelete}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-card/60 border border-border text-muted-foreground hover:text-foreground hover:bg-card transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Trash2 className="h-3 w-3" /> Delete
        </button>
        <button
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-card/60 border border-border text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>
      {mode === "connect" && (
        <div className="absolute z-10 bottom-3 left-3 text-xs text-muted-foreground bg-card/70 border border-border rounded-md px-2 py-1">
          {connectFrom === null ? "Tap a node to start" : `Tap another node to connect to N${connectFrom}`}
        </div>
      )}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-xs text-muted-foreground/70 uppercase tracking-[0.2em]">Empty canvas — add a node to start</div>
        </div>
      )}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full touch-none"
        onPointerDown={onBackgroundDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <defs>
          <radialGradient id="pg-node">
            <stop offset="0%" stopColor="oklch(0.92 0.16 295)" />
            <stop offset="100%" stopColor="oklch(0.62 0.22 295)" />
          </radialGradient>
          <filter id="pg-glow">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
        </defs>
        <rect data-bg="1" x={0} y={0} width={W} height={H} fill="transparent" />
        {edges.map((e) => {
          const a = nodes.find((n) => n.id === e.a);
          const b = nodes.find((n) => n.id === e.b);
          if (!a || !b) return null;
          const isSel = selectedEdge === e.id;
          return (
            <g key={e.id}>
              {/* hit area */}
              <line
                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke="transparent" strokeWidth={14}
                onPointerDown={(ev) => onEdgeDown(ev, e.id)}
                onContextMenu={(ev) => onEdgeContext(ev, e.id)}
                className="cursor-pointer"
              />
              <line
                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={isSel ? "oklch(0.92 0.18 205)" : "oklch(0.82 0.15 205 / 0.55)"}
                strokeWidth={isSel ? 2.2 : 1.4}
                pointerEvents="none"
              />
            </g>
          );
        })}
        {nodes.map((n) => {
          const isSource = connectFrom === n.id;
          const isSel = selectedNode === n.id;
          return (
            <g key={n.id} onPointerDown={(e) => onNodeDown(e, n.id)} className="cursor-pointer">
              <circle cx={n.x} cy={n.y} r={isSource || isSel ? 30 : 26} fill="url(#pg-node)" opacity={isSource ? 0.55 : 0.35} filter="url(#pg-glow)" />
              <circle
                cx={n.x} cy={n.y} r={NODE_R}
                fill="url(#pg-node)"
                stroke={isSource ? "oklch(0.95 0.2 205)" : isSel ? "oklch(0.9 0.12 295)" : "oklch(1 0 0 / 0.4)"}
                strokeWidth={isSource ? 2.5 : isSel ? 2 : 1}
              />
              <text
                x={n.x} y={n.y + 4}
                textAnchor="middle" fontSize="10" fontWeight="600"
                fill="oklch(0.12 0.02 270)" pointerEvents="none"
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ToolBtn({
  active, onClick, icon: Icon, label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Plus;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md transition-colors border ${
        active
          ? "bg-gradient-to-r from-sg-purple to-sg-cyan text-background border-transparent"
          : "bg-card/60 border-border text-muted-foreground hover:text-foreground hover:bg-card"
      }`}
    >
      <Icon className="h-3 w-3" /> {label}
    </button>
  );
}
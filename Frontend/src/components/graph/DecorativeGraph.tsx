import { useEffect, useRef, useState } from "react";

interface Node { x: number; y: number; vx: number; vy: number; r: number; hue: number }

const NODE_COUNT = 14;

export function DecorativeGraph() {
  const ref = useRef<SVGSVGElement>(null);
  const [, force] = useState(0);
  const nodesRef = useRef<Node[]>([]);
  const edgesRef = useRef<Array<[number, number]>>([]);

  if (nodesRef.current.length === 0) {
    const nodes: Node[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: 50 + Math.random() * 400,
        y: 50 + Math.random() * 400,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        r: 5 + Math.random() * 6,
        hue: Math.random() < 0.5 ? 295 : 205,
      });
    }
    nodesRef.current = nodes;
    const edges: Array<[number, number]> = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const a = (i + 1) % NODE_COUNT;
      edges.push([i, a]);
      if (Math.random() < 0.35) {
        const b = Math.floor(Math.random() * NODE_COUNT);
        if (b !== i) edges.push([i, b]);
      }
    }
    edgesRef.current = edges;
  }

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const nodes = nodesRef.current;
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 30 || n.x > 470) n.vx *= -1;
        if (n.y < 30 || n.y > 470) n.vy *= -1;
      }
      // weak attraction towards center
      for (const n of nodes) {
        n.vx += (250 - n.x) * 0.00002;
        n.vy += (250 - n.y) * 0.00002;
      }
      force((c) => (c + 1) % 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const nodes = nodesRef.current;
  const edges = edgesRef.current;

  return (
    <svg
      ref={ref}
      viewBox="0 0 500 500"
      className="w-full h-full select-none pointer-events-none"
    >
      <defs>
        <radialGradient id="dg-node-purple" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="oklch(0.85 0.18 295)" stopOpacity="1" />
          <stop offset="60%" stopColor="oklch(0.68 0.22 295)" stopOpacity="0.85" />
          <stop offset="100%" stopColor="oklch(0.45 0.2 295)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dg-node-cyan" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="oklch(0.92 0.12 205)" stopOpacity="1" />
          <stop offset="60%" stopColor="oklch(0.82 0.15 205)" stopOpacity="0.85" />
          <stop offset="100%" stopColor="oklch(0.55 0.15 205)" stopOpacity="0" />
        </radialGradient>
        <filter id="dg-glow">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {edges.map(([a, b], i) => {
        const A = nodes[a];
        const B = nodes[b];
        return (
          <line
            key={i}
            x1={A.x}
            y1={A.y}
            x2={B.x}
            y2={B.y}
            stroke="oklch(0.78 0.16 250 / 0.25)"
            strokeWidth={1}
          />
        );
      })}

      {nodes.map((n, i) => (
        <g key={i}>
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r * 2.6}
            fill={n.hue === 295 ? "url(#dg-node-purple)" : "url(#dg-node-cyan)"}
            opacity={0.35}
            filter="url(#dg-glow)"
          >
            <animate
              attributeName="opacity"
              values="0.25;0.5;0.25"
              dur={`${3 + (i % 4)}s`}
              repeatCount="indefinite"
            />
          </circle>
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r}
            fill={n.hue === 295 ? "oklch(0.78 0.2 295)" : "oklch(0.88 0.14 205)"}
          />
        </g>
      ))}
    </svg>
  );
}
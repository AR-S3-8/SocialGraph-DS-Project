import { useMemo, useRef, useState } from "react";
import { users, friendships, networkLayout, communityColors } from "@/data/mock";

export function NetworkGraph() {
  const [transform, setTransform] = useState({ k: 1, x: 0, y: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const panState = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 900;
  const H = 600;

  const layout = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    for (const p of networkLayout) map.set(p.id, { x: p.x * W, y: p.y * H });
    return map;
  }, []);

  const clamp = (v: number, lo: number, hi: number) =>
    Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo;

  const onWheel = (e: React.WheelEvent) => {
    const scale = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    setTransform((t) => {
      const nk = clamp(t.k * scale, 0.5, 4);
      return {
        k: nk,
        x: clamp(t.x, -5000, 5000),
        y: clamp(t.y, -5000, 5000),
      };
    });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    panState.current = { x: e.clientX, y: e.clientY, tx: transform.x, ty: transform.y };
    (e.target as Element).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!panState.current) return;
    const ps = panState.current;
    const dx = e.clientX - ps.x;
    const dy = e.clientY - ps.y;
    const nx = clamp(ps.tx + dx, -5000, 5000);
    const ny = clamp(ps.ty + dy, -5000, 5000);
    setTransform((t) => ({ k: t.k, x: nx, y: ny }));
  };
  const onPointerUp = () => {
    panState.current = null;
  };

  const hoveredUser = hovered ? users.find((u) => u.username === hovered) : null;
  const hoveredPos = hovered ? layout.get(hovered) : null;

  return (
    <div className="relative w-full h-full">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <defs>
          <filter id="ng-glow">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        <g transform={`translate(${transform.x} ${transform.y}) scale(${transform.k})`}>
          {/* community halos */}
          {[0, 1, 2, 3].map((c) => {
            const members = users
              .filter((u) => u.communityId === c)
              .map((u) => layout.get(u.username))
              .filter((p): p is { x: number; y: number } => !!p);
            if (members.length === 0) return null;
            const cx = members.reduce((s, p) => s + p.x, 0) / members.length;
            const cy = members.reduce((s, p) => s + p.y, 0) / members.length;
            if (!Number.isFinite(cx) || !Number.isFinite(cy)) return null;
            return (
              <circle
                key={c}
                cx={cx}
                cy={cy}
                r={130}
                fill={communityColors[c]}
                opacity={0.07}
                filter="url(#ng-glow)"
              />
            );
          })}

          {friendships.map(([a, b], i) => {
            const A = layout.get(a);
            const B = layout.get(b);
            if (!A || !B) return null;
            const isHi = hovered && (a === hovered || b === hovered);
            return (
              <line
                key={i}
                x1={A.x}
                y1={A.y}
                x2={B.x}
                y2={B.y}
                stroke={isHi ? "oklch(0.9 0.18 205)" : "oklch(0.7 0.1 250 / 0.18)"}
                strokeWidth={isHi ? 1.5 : 0.8}
              />
            );
          })}

          {users.map((u) => {
            const p = layout.get(u.username);
            if (!p) return null;
            const color = communityColors[u.communityId] ?? communityColors[0];
            const isHi = hovered === u.username;
            return (
              <g
                key={u.id}
                onPointerEnter={() => setHovered(u.username)}
                onPointerLeave={() => setHovered((h) => (h === u.username ? null : h))}
                className="cursor-pointer"
              >
                <circle cx={p.x} cy={p.y} r={isHi ? 18 : 12} fill={color} opacity={0.3} filter="url(#ng-glow)" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHi ? 9 : 7}
                  fill={color}
                  stroke="oklch(1 0 0 / 0.35)"
                  strokeWidth={1}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {hoveredUser && hoveredPos && (
        <div
          className="pointer-events-none absolute glass rounded-lg px-3 py-2 text-xs"
          style={{
            left: `${clamp((hoveredPos.x * transform.k + transform.x) / W * 100, -20, 120)}%`,
            top: `${clamp((hoveredPos.y * transform.k + transform.y) / H * 100, -20, 120)}%`,
            transform: "translate(12px, -50%)",
          }}
        >
          <div className="font-medium text-foreground">{hoveredUser.fullName}</div>
          <div className="text-muted-foreground">@{hoveredUser.username}</div>
          <div className="text-muted-foreground mt-0.5">Community {hoveredUser.communityId + 1}</div>
        </div>
      )}

      <div className="absolute bottom-3 right-3 text-[10px] uppercase tracking-widest text-muted-foreground">
        scroll to zoom · drag to pan
      </div>
    </div>
  );
}
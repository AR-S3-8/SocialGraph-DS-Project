import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type NetworkUser = {
  id: number;
  username: string;
  full_name: string;
};

export type NetworkFriendship = {
  user_a: number;
  user_b: number;
};

export type NetworkGroup = {
  group_id: number;
  size: number;
  members: NetworkUser[];
};

type NetworkGraphProps = {
  users: NetworkUser[];
  friendships: NetworkFriendship[];
  groups: NetworkGroup[];
};

type Point = { x: number; y: number };
type ViewTransform = { k: number; x: number; y: number };
type PanState = {
  pointerId: number;
  startPoint: Point;
  startTransform: ViewTransform;
};

const W = 1000;
const H = 620;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4;

const groupColor = (index: number) =>
  `hsl(${(index * 137.508 + 275) % 360} 82% 62%)`;

const clamp = (value: number, low: number, high: number) =>
  Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : low;

function safeTransform(transform: ViewTransform): ViewTransform {
  return {
    k: clamp(transform.k, MIN_ZOOM, MAX_ZOOM),
    x: clamp(transform.x, -5000, 5000),
    y: clamp(transform.y, -5000, 5000),
  };
}

function clientPointToSvg(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
): Point | null {
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;

  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  const converted = point.matrixTransform(matrix.inverse());

  if (!Number.isFinite(converted.x) || !Number.isFinite(converted.y)) {
    return null;
  }

  return { x: converted.x, y: converted.y };
}

export function NetworkGraph({
  users,
  friendships,
  groups,
}: NetworkGraphProps) {
  const [transform, setTransform] = useState<ViewTransform>({
    k: 1,
    x: 0,
    y: 0,
  });
  const [hovered, setHovered] = useState<number | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const transformRef = useRef<ViewTransform>(transform);
  const panState = useRef<PanState | null>(null);
  const pendingTransform = useRef<ViewTransform | null>(null);
  const animationFrame = useRef<number | null>(null);

  const graph = useMemo(() => {
    const userGroup = new Map<number, number>();
    groups.forEach((group, groupIndex) => {
      group.members.forEach((member) => userGroup.set(member.id, groupIndex));
    });

    const groupAdjacency = groups.map(() => new Set<number>());
    friendships.forEach(({ user_a, user_b }) => {
      const groupA = userGroup.get(user_a);
      const groupB = userGroup.get(user_b);
      if (
        groupA === undefined ||
        groupB === undefined ||
        groupA === groupB
      ) {
        return;
      }
      groupAdjacency[groupA].add(groupB);
      groupAdjacency[groupB].add(groupA);
    });

    const visited = new Set<number>();
    const groupComponents: number[][] = [];
    for (let start = 0; start < groups.length; start += 1) {
      if (visited.has(start)) continue;
      const component: number[] = [];
      const queue = [start];
      visited.add(start);
      while (queue.length) {
        const current = queue.shift();
        if (current === undefined) break;
        component.push(current);
        groupAdjacency[current].forEach((neighbor) => {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        });
      }
      groupComponents.push(component.sort((a, b) => a - b));
    }
    groupComponents.sort((a, b) => b.length - a.length || a[0] - b[0]);

    const groupCenters = new Map<number, Point>();
    groupComponents.forEach((component, componentIndex) => {
      let componentCenter: Point;
      if (groupComponents.length === 1) {
        componentCenter = { x: W / 2, y: H / 2 };
      } else if (componentIndex === 0) {
        componentCenter = { x: W * 0.36, y: H * 0.5 };
      } else {
        const sideCount = groupComponents.length - 1;
        componentCenter = {
          x: W * 0.8,
          y: H * (componentIndex / (sideCount + 1)),
        };
      }

      const componentRadius =
        component.length > 1
          ? Math.min(190, 90 + component.length * 24)
          : 0;
      component.forEach((groupIndex, index) => {
        const angle =
          -Math.PI / 2 +
          (Math.PI * 2 * index) / Math.max(component.length, 1);
        groupCenters.set(groupIndex, {
          x: componentCenter.x + Math.cos(angle) * componentRadius,
          y: componentCenter.y + Math.sin(angle) * componentRadius,
        });
      });
    });

    const positions = new Map<number, Point>();
    groups.forEach((group, groupIndex) => {
      const center = groupCenters.get(groupIndex) ?? {
        x: W / 2,
        y: H / 2,
      };
      const members = [...group.members].sort((a, b) => a.id - b.id);
      members.forEach((member, index) => {
        const angle = index * 2.3999632297 + groupIndex * 0.31;
        const radius = index === 0 ? 0 : 18 + Math.sqrt(index) * 12;
        positions.set(member.id, {
          x: center.x + Math.cos(angle) * radius,
          y: center.y + Math.sin(angle) * radius,
        });
      });
    });

    return { positions, groupCenters, userGroup };
  }, [friendships, groups]);

  const scheduleTransform = useCallback((next: ViewTransform) => {
    const safeNext = safeTransform(next);
    transformRef.current = safeNext;
    pendingTransform.current = safeNext;

    if (animationFrame.current !== null) return;

    animationFrame.current = window.requestAnimationFrame(() => {
      animationFrame.current = null;
      const queued = pendingTransform.current;
      pendingTransform.current = null;
      if (queued) setTransform(queued);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (animationFrame.current !== null) {
        window.cancelAnimationFrame(animationFrame.current);
      }
    };
  }, []);

  // React keeps onWheel passive. A native non-passive listener is needed so
  // zooming the graph does not also scroll the whole page.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const onWheel = (event: WheelEvent) => {
      if (event.cancelable) event.preventDefault();

      const cursor = clientPointToSvg(svg, event.clientX, event.clientY);
      if (!cursor) return;

      const current = transformRef.current;
      const deltaMultiplier =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? H
            : 1;
      const zoomFactor = Math.exp(-event.deltaY * deltaMultiplier * 0.0015);
      const nextK = clamp(current.k * zoomFactor, MIN_ZOOM, MAX_ZOOM);

      if (nextK === current.k) return;

      const ratio = nextK / current.k;
      scheduleTransform({
        k: nextK,
        x: cursor.x - (cursor.x - current.x) * ratio,
        y: cursor.y - (cursor.y - current.y) * ratio,
      });
    };

    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [scheduleTransform]);

  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!event.isPrimary || event.button !== 0) return;

    const startPoint = clientPointToSvg(
      event.currentTarget,
      event.clientX,
      event.clientY,
    );
    if (!startPoint) return;

    panState.current = {
      pointerId: event.pointerId,
      startPoint,
      startTransform: transformRef.current,
    };

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The pointer may already have been cancelled by the browser.
      panState.current = null;
    }
  };

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const pan = panState.current;
    if (!pan || pan.pointerId !== event.pointerId) return;

    const currentPoint = clientPointToSvg(
      event.currentTarget,
      event.clientX,
      event.clientY,
    );
    if (!currentPoint) return;

    // Use the local `pan` snapshot. Do not read panState.current from inside a
    // queued state updater because pointerup/pointercancel can clear that ref first.
    scheduleTransform({
      k: pan.startTransform.k,
      x: pan.startTransform.x + (currentPoint.x - pan.startPoint.x),
      y: pan.startTransform.y + (currentPoint.y - pan.startPoint.y),
    });
  };

  const finishPan = (event: React.PointerEvent<SVGSVGElement>) => {
    const pan = panState.current;
    if (!pan || pan.pointerId !== event.pointerId) return;

    panState.current = null;

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Pointer capture may already have been released automatically.
    }
  };

  const hoveredUser =
    hovered === null
      ? null
      : users.find((user) => user.id === hovered) ?? null;
  const hoveredPosition =
    hovered === null ? null : graph.positions.get(hovered) ?? null;
  const hoveredGroup =
    hovered === null ? undefined : graph.userGroup.get(hovered);

  return (
    <div className="relative h-full w-full">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="h-full w-full cursor-grab touch-none overscroll-contain active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishPan}
        onPointerCancel={finishPan}
        onLostPointerCapture={() => {
          panState.current = null;
        }}
      >
        <defs>
          <filter id="ng-glow">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        <rect
          x={0}
          y={0}
          width={W}
          height={H}
          fill="transparent"
          pointerEvents="all"
        />

        <g
          transform={`translate(${transform.x} ${transform.y}) scale(${transform.k})`}
        >
          {groups.map((group, groupIndex) => {
            const center = graph.groupCenters.get(groupIndex);
            if (!center) return null;
            const radius = Math.max(
              62,
              38 + Math.sqrt(group.members.length) * 14,
            );
            return (
              <g key={group.group_id} pointerEvents="none">
                <circle
                  cx={center.x}
                  cy={center.y}
                  r={radius}
                  fill={groupColor(groupIndex)}
                  opacity={0.075}
                  filter="url(#ng-glow)"
                />
                <text
                  x={center.x}
                  y={center.y - radius - 10}
                  textAnchor="middle"
                  fill={groupColor(groupIndex)}
                  fontSize={12}
                  opacity={0.9}
                >
                  Group {groupIndex + 1}
                </text>
              </g>
            );
          })}

          {friendships.map(({ user_a, user_b }) => {
            const pointA = graph.positions.get(user_a);
            const pointB = graph.positions.get(user_b);
            if (!pointA || !pointB) return null;
            const highlighted =
              hovered !== null && (user_a === hovered || user_b === hovered);
            const bridge =
              graph.userGroup.get(user_a) !== graph.userGroup.get(user_b);
            return (
              <line
                key={`${user_a}-${user_b}`}
                x1={pointA.x}
                y1={pointA.y}
                x2={pointB.x}
                y2={pointB.y}
                stroke={
                  highlighted
                    ? "oklch(0.9 0.18 205)"
                    : bridge
                      ? "oklch(0.82 0.16 205 / 0.72)"
                      : "oklch(0.7 0.1 250 / 0.2)"
                }
                strokeWidth={highlighted ? 2 : bridge ? 1.7 : 0.75}
                pointerEvents="none"
              />
            );
          })}

          {users.map((user) => {
            const point = graph.positions.get(user.id);
            const groupIndex = graph.userGroup.get(user.id);
            if (!point || groupIndex === undefined) return null;
            const color = groupColor(groupIndex);
            const highlighted = hovered === user.id;
            return (
              <g
                key={user.id}
                onPointerEnter={() => setHovered(user.id)}
                onPointerLeave={() =>
                  setHovered((current) =>
                    current === user.id ? null : current,
                  )
                }
                className="cursor-pointer"
              >
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={highlighted ? 17 : 11}
                  fill={color}
                  opacity={0.28}
                  filter="url(#ng-glow)"
                  pointerEvents="none"
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={highlighted ? 8.5 : 6.5}
                  fill={color}
                  stroke="oklch(1 0 0 / 0.4)"
                  strokeWidth={1}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {hoveredUser && hoveredPosition && hoveredGroup !== undefined && (
        <div
          className="pointer-events-none absolute rounded-lg glass px-3 py-2 text-xs"
          style={{
            left: `${clamp(
              ((hoveredPosition.x * transform.k + transform.x) / W) * 100,
              -20,
              120,
            )}%`,
            top: `${clamp(
              ((hoveredPosition.y * transform.k + transform.y) / H) * 100,
              -20,
              120,
            )}%`,
            transform: "translate(12px, -50%)",
          }}
        >
          <div className="font-medium text-foreground">
            {hoveredUser.full_name}
          </div>
          <div className="text-muted-foreground">
            @{hoveredUser.username}
          </div>
          <div className="mt-0.5 text-muted-foreground">
            Group {hoveredGroup + 1}
          </div>
        </div>
      )}

      <div className="absolute bottom-3 right-3 text-[10px] uppercase tracking-widest text-muted-foreground">
        scroll to zoom · drag to pan
      </div>
    </div>
  );
}

"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export interface BeamFlowNode {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface AnimatedBeamFlowProps {
  sources: readonly BeamFlowNode[];
  hub: BeamFlowNode;
  destinations: readonly BeamFlowNode[];
  bidirectional?: boolean;
  speed?: number;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  label?: string;
  className?: string;
}

type Connection = { node: string; path: string; delay: number };

const beamStyles = `
  @keyframes cuekit-flow-travel {
    from { stroke-dashoffset: 23; }
    to { stroke-dashoffset: -101; }
  }
  @media (prefers-reduced-motion: reduce) {
    .cuekit-flow-beam { display: none; }
  }
`;

export function AnimatedBeamFlow({
  sources,
  hub,
  destinations,
  bidirectional = false,
  speed = 1,
  value,
  defaultValue = null,
  onValueChange,
  label,
  className,
}: AnimatedBeamFlowProps) {
  const diagramRef = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLButtonElement>());
  const [connections, setConnections] = useState<Connection[]>([]);
  const [visible, setVisible] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const selected = value === undefined ? internalValue : value;
  const active = hovered ?? focused ?? selected;

  function select(next: string | null) {
    if (value === undefined) setInternalValue(next);
    if (next !== selected) onValueChange?.(next);
  }

  useLayoutEffect(() => {
    const diagram = diagramRef.current;
    const center = nodes.current.get(hub.id);
    if (!diagram || !center) return;

    function measure() {
      if (!diagram || !center) return;
      const bounds = diagram.getBoundingClientRect();
      if (!diagram.offsetWidth || !diagram.offsetHeight || !bounds.width || !bounds.height) return;
      const scaleX = bounds.width / diagram.offsetWidth;
      const scaleY = bounds.height / diagram.offsetHeight;

      function anchor(rect: DOMRect, right: boolean) {
        return {
          x: ((right ? rect.right : rect.left) - bounds.left) / scaleX,
          y: (rect.top + rect.height / 2 - bounds.top) / scaleY,
        };
      }

      const core = center.getBoundingClientRect();

      function connect(items: readonly BeamFlowNode[], incoming: boolean) {
        return items.flatMap(({ id }, index) => {
          const node = nodes.current.get(id);
          if (!node) return [];
          const rect = node.getBoundingClientRect();
          const start = anchor(incoming ? rect : core, true);
          const end = anchor(incoming ? core : rect, false);
          const bend = start.x + (end.x - start.x) * 0.5;
          return [{
            node: id,
            path: `M ${start.x} ${start.y} C ${bend} ${start.y} ${bend} ${end.y} ${end.x} ${end.y}`,
            delay: (index * 0.28 + (incoming ? 0 : 0.32)) % 1,
          }];
        });
      }

      setConnections([...connect(sources, true), ...connect(destinations, false)]);
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(diagram);
    nodes.current.forEach((node) => resize.observe(node));
    return () => resize.disconnect();
  }, [sources, hub.id, destinations]);

  useLayoutEffect(() => {
    const diagram = diagramRef.current;
    if (!diagram) return;
    const intersection = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    intersection.observe(diagram);
    return () => intersection.disconnect();
  }, []);

  const duration = 3.2 / (Number.isFinite(speed) ? Math.max(0.1, speed) : 1);

  function renderNode(node: BeamFlowNode, core = false) {
    return (
      <button
        key={node.id}
        ref={(element) => {
          if (element) nodes.current.set(node.id, element);
          else nodes.current.delete(node.id);
        }}
        type="button"
        aria-label={node.label}
        aria-pressed={selected === node.id}
        onClick={() => select(selected === node.id ? null : node.id)}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") setHovered(node.id);
        }}
        onPointerLeave={() => setHovered(null)}
        onFocus={() => setFocused(node.id)}
        onBlur={() => setFocused(null)}
        className={core
          ? "relative z-10 grid size-[60px] shrink-0 cursor-pointer place-content-center justify-items-center gap-1 rounded-2xl border border-foreground bg-foreground px-1 text-[11px] font-semibold leading-tight text-background transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-safe:active:scale-[0.96] sm:size-20"
          : "relative z-10 flex h-11 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-border bg-card px-3.5 text-[13px] font-medium text-foreground @min-[390px]:h-9 @min-[390px]:flex-row @min-[390px]:justify-start @min-[390px]:gap-2 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[active=true]:bg-muted data-[active=true]:ring-1 data-[active=true]:ring-inset data-[active=true]:ring-border/70 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]"}
        data-active={active === node.id}
      >
        {node.icon && <span className={core ? "[&>svg]:size-5" : "shrink-0 [&>svg]:size-3.5"} aria-hidden="true">{node.icon}</span>}
        <span className={core ? "max-w-[52px] truncate sm:max-w-[72px]" : "block max-w-[calc(100%+1.25rem)] min-w-0 truncate @min-[390px]:max-w-full"}>{node.label}</span>
      </button>
    );
  }

  return (
    <div
      ref={diagramRef}
      role="group"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        setHovered(null);
        setFocused(null);
        select(null);
      }}
      className={`@container relative isolate grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2.5 ${className ?? ""}`}
    >
      <style>{beamStyles}</style>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible text-foreground" fill="none">
        {connections.map((connection) => {
          const highlighted = active === hub.id || active === connection.node;
          const dimmed = active !== null && !highlighted;
          return (
            <g key={connection.node} opacity={dimmed ? 0.38 : 1}>
              <path d={connection.path} stroke="currentColor" strokeWidth={1} strokeOpacity={highlighted ? 0.38 : 0.18} />
              {(bidirectional ? [false, true] : [false]).map((reverse) => {
                const animation: CSSProperties = {
                  animationName: "cuekit-flow-travel",
                  animationDuration: `${duration}s`,
                  animationDelay: `-${duration * (connection.delay + (reverse ? 0.46 : 0))}s`,
                  animationDirection: reverse ? "reverse" : "normal",
                  animationTimingFunction: "linear",
                  animationIterationCount: "infinite",
                  animationPlayState: visible ? "running" : "paused",
                };
                return (
                  <g key={String(reverse)} className="cuekit-flow-beam">
                    <path d={connection.path} pathLength={100} stroke="currentColor" strokeWidth={3.5} strokeOpacity={0.13} strokeLinecap="round" strokeDasharray="22 102" style={animation} />
                    <path d={connection.path} pathLength={100} stroke="currentColor" strokeWidth={1.5} strokeOpacity={0.82} strokeLinecap="round" strokeDasharray="12 112" style={{ ...animation, animationDelay: `calc(${animation.animationDelay} + ${duration * (reverse ? -0.05 : 0.03)}s)` }} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <div className="grid min-w-0 gap-3 @min-[390px]:pr-5">{sources.map((node) => renderNode(node))}</div>
      {renderNode(hub, true)}
      <div className="grid min-w-0 gap-3 @min-[390px]:pl-5">{destinations.map((node) => renderNode(node))}</div>
    </div>
  );
}

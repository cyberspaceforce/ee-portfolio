import type { Diagram as DiagramData, DiagramNode } from '@/lib/types';

type Point = { x: number; y: number };

/** Orthogonal route between two blocks: side-to-side when apart, top-to-bottom when stacked. */
function route(a: DiagramNode, b: DiagramNode): { d: string; mid: Point; end: Point } {
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;

  if (b.x >= a.x + a.w || b.x + b.w <= a.x) {
    const right = b.x >= a.x + a.w;
    const sx = right ? a.x + a.w : a.x;
    const ex = right ? b.x : b.x + b.w;
    const mx = Math.round((sx + ex) / 2);
    return { d: `M${sx} ${acy} H${mx} V${bcy} H${ex}`, mid: { x: mx, y: (acy + bcy) / 2 }, end: { x: ex, y: bcy } };
  }
  const down = b.y >= a.y + a.h;
  const sy = down ? a.y + a.h : a.y;
  const ey = down ? b.y : b.y + b.h;
  const my = Math.round((sy + ey) / 2);
  return { d: `M${acx} ${sy} V${my} H${bcx} V${ey}`, mid: { x: (acx + bcx) / 2, y: my }, end: { x: bcx, y: ey } };
}

type Interactive = {
  /** The block being explored: it and its connections light up, the rest dims. */
  active?: string | null;
  onPick?: (id: string | null, how: 'hover' | 'select') => void;
};

export function Diagram({ diagram, id, active = null, onPick }: { diagram: DiagramData; id: string } & Interactive) {
  const byId = new Map(diagram.nodes.map((n) => [n.id, n]));
  const marker = `arrow-${id}`;
  const linked = new Set<string>();
  if (active) {
    linked.add(active);
    diagram.edges.forEach((e) => {
      if (e.from === active) linked.add(e.to);
      if (e.to === active) linked.add(e.from);
    });
  }
  const state = (on: boolean) => (active ? (on ? ' is-hot' : ' is-dim') : '');
  return (
    <svg
      viewBox="0 0 600 300"
      role={onPick ? 'group' : 'img'}
      aria-label={`${diagram.title}. ${diagram.caption}`}
      onMouseLeave={onPick ? () => onPick(null, 'hover') : undefined}
    >
      <defs>
        <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" style={{ fill: 'var(--dg-stroke)' }} />
        </marker>
      </defs>
      {diagram.edges.map((e, i) => {
        const a = byId.get(e.from);
        const b = byId.get(e.to);
        if (!a || !b) return null;
        const r = route(a, b);
        return (
          <g key={i} className={`dg-link${state(e.from === active || e.to === active)}`}>
            <path className={`dg-edge${e.dashed ? ' dg-edge--dashed' : ''}`} d={r.d} markerEnd={`url(#${marker})`} />
            {e.label ? (
              <>
                <rect
                  className="dg-edge-label-bg"
                  x={r.mid.x - e.label.length * 2.6 - 4}
                  y={r.mid.y - 7}
                  width={e.label.length * 5.2 + 8}
                  height={13}
                />
                <text className="dg-edge-label" x={r.mid.x} y={r.mid.y + 3} textAnchor="middle">
                  {e.label}
                </text>
              </>
            ) : null}
          </g>
        );
      })}
      {diagram.nodes.map((n) => (
        <g
          key={n.id}
          className={`dg-node${n.accent ? ' dg-node--accent' : ''}${state(linked.has(n.id))}${active === n.id ? ' is-current' : ''}`}
          {...(onPick
            ? {
                tabIndex: 0,
                role: 'button',
                'aria-label': `${n.label}${n.sub ? `, ${n.sub}` : ''}`,
                'aria-pressed': active === n.id,
                onMouseEnter: () => onPick(n.id, 'hover'),
                onFocus: () => onPick(n.id, 'hover'),
                onClick: () => onPick(n.id, 'select'),
                onKeyDown: (ev: React.KeyboardEvent) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    onPick(n.id, 'select');
                  }
                },
              }
            : {})}
        >
          <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="2" />
          <text x={n.x + n.w / 2} y={n.y + n.h / 2 + (n.sub ? -2 : 4)} textAnchor="middle">
            {n.label}
          </text>
          {n.sub ? (
            <text className="dg-sub" x={n.x + n.w / 2} y={n.y + n.h / 2 + 13} textAnchor="middle">
              {n.sub}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

export function DiagramFigure({ diagram, id }: { diagram: DiagramData; id: string }) {
  return (
    <figure className="figure">
      <div style={{ padding: '20px 14px 4px' }}>
        <Diagram diagram={diagram} id={id} />
      </div>
      <figcaption>{diagram.caption}</figcaption>
    </figure>
  );
}

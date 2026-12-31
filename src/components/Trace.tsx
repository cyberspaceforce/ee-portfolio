/**
 * The circuit-trace divider that sits on the bottom border of a section.
 * Its "current" animates once the parent element gets data-live="true" (see LiveObserver).
 * `variant` shifts the bumps so neighbouring dividers do not look identical.
 * The line stretches with the page; the junction dots are HTML so they stay round.
 */
const SHAPES = [
  'M0 26 H180 L200 10 H320 L338 26 H520 L540 40 H700 L718 26 H1000',
  'M0 26 H120 L138 40 H300 L318 26 H560 L578 10 H760 L778 26 H1000',
  'M0 26 H260 L278 10 H420 L438 26 H640 L658 40 H860 L878 26 H1000',
];
const NODES = [
  [[200, 10], [700, 40]],
  [[138, 40], [760, 10]],
  [[278, 10], [860, 40]],
];

export function Trace({ variant = 0 }: { variant?: number }) {
  const i = Math.abs(variant) % SHAPES.length;
  return (
    <div className="trace" aria-hidden="true">
      <svg viewBox="0 0 1000 52" preserveAspectRatio="none">
        <path className="trace-base" d={SHAPES[i]} />
        <path className="trace-current" d={SHAPES[i]} />
      </svg>
      {NODES[i].map(([x, y]) => (
        <span key={x} className="trace-node" style={{ left: `${x / 10}%`, top: `${y}px` }} />
      ))}
    </div>
  );
}

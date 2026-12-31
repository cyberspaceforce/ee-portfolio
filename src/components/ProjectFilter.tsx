'use client';

import { useState } from 'react';

/**
 * Category filter for the case-study grid. The cards are rendered on the server and passed in
 * as children keyed by category, so filtering only toggles visibility.
 */
export function ProjectFilter({
  categories,
  items,
}: {
  categories: string[];
  items: { category: string; node: React.ReactNode; key: string }[];
}) {
  const [active, setActive] = useState<string>('All');
  const counts = new Map<string, number>();
  for (const it of items) counts.set(it.category, (counts.get(it.category) ?? 0) + 1);
  const visible = active === 'All' ? items : items.filter((i) => i.category === active);

  return (
    <>
      <div className="filter" role="group" aria-label="Filter case studies by category">
        {['All', ...categories].map((c) => (
          <button key={c} type="button" aria-pressed={active === c} onClick={() => setActive(c)}>
            {c}
            <b>{c === 'All' ? items.length : (counts.get(c) ?? 0)}</b>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} case studies
      </p>
      <div className="project-grid">
        {visible.map((i) => (
          <div key={i.key} style={{ display: 'contents' }}>
            {i.node}
          </div>
        ))}
      </div>
    </>
  );
}

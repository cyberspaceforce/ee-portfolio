'use client';

import { useState } from 'react';
import type { Diagram as DiagramData } from '@/lib/types';
import { Diagram } from './Diagram';

/**
 * Case study block diagram that visitors can explore. Pointing at a block (or tapping it on a phone)
 * lights up its connections with moving current and shows a short note on what it does.
 */
export function DiagramExplorer({ diagram, id }: { diagram: DiagramData; id: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const active = hover ?? selected;
  const node = diagram.nodes.find((n) => n.id === active);

  return (
    <figure className="figure dg-explore">
      <div style={{ padding: '20px 14px 4px' }}>
        <Diagram
          diagram={diagram}
          id={id}
          active={active}
          onPick={(nid, how) => {
            if (how === 'hover') setHover(nid);
            else setSelected((cur) => (cur === nid ? null : nid));
          }}
        />
      </div>
      <div className="dg-note" aria-live="polite">
        {node ? (
          <p>
            <b>{node.label}</b>
            {node.sub ? <span className="dg-note-sub">{node.sub}</span> : null}
            {node.note ? <span className="dg-note-text">{node.note}</span> : null}
          </p>
        ) : (
          <p className="dg-note-hint">Point at or tap any block to see what it does and how it connects.</p>
        )}
      </div>
      <figcaption>{diagram.caption}</figcaption>
    </figure>
  );
}

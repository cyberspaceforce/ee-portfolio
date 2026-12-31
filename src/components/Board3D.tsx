'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowUp, RotateCcw } from 'lucide-react';
import type { BoardApi } from './board3d/scene';
import type { BoardPart } from './board3d/parts';

/**
 * Interactive 3D board for the home hero. The board builds itself, then visitors can turn it,
 * hover a part to name it and click it to zoom in. Falls back to the flat illustration if WebGL fails.
 */
export function Board3D({ signature, fallback }: { signature: string; fallback: ReactNode }) {
  const viewRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<BoardApi | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [hover, setHover] = useState<BoardPart | null>(null);
  const [focus, setFocus] = useState<BoardPart | null>(null);
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { mountBoard } = await import('./board3d/scene');
        if (cancelled || !viewRef.current || !cardRef.current) return;
        const api = await mountBoard(viewRef.current, cardRef.current, { onHover: setHover, onFocus: setFocus, onPowered: () => {} }, signature);
        if (cancelled) return api.dispose();
        apiRef.current = api;
        setState('ready');
      } catch (err) {
        console.error('3D board failed to load', err);
        if (!cancelled) setState('failed');
      }
    })();
    return () => {
      cancelled = true;
      apiRef.current?.dispose();
      apiRef.current = null;
    };
  }, [signature]);

  if (state === 'failed') return <>{fallback}</>;

  return (
    <div className="b3d" data-state={state}>
      <div className="b3d-view" ref={viewRef} aria-label="Interactive 3D model of a microcontroller board" role="img" />
      {state === 'loading' && <p className="b3d-loading">Loading parts…</p>}

      <div className={`b3d-card${hover ? ' is-on' : ''}`} ref={cardRef} aria-hidden="true">
        <small>{hover?.id}</small>
        <b>{hover?.name}</b>
        <span>{hover?.pkg}</span>
      </div>

      <aside className={`b3d-detail${focus ? ' is-on' : ''}`} aria-live="polite" aria-hidden={!focus}>
        {focus && (
          <>
            <small>{focus.id}</small>
            <h3>{focus.name}</h3>
            <dl>
              <div>
                <dt>Package</dt>
                <dd>{focus.pkg}</dd>
              </div>
              <div>
                <dt>What it does</dt>
                <dd>{focus.role}</dd>
              </div>
            </dl>
            <button type="button" onClick={() => apiRef.current?.unfocus()}>
              <ArrowLeft aria-hidden="true" /> Whole board
            </button>
          </>
        )}
      </aside>

      <div className="b3d-tools">
        <button
          type="button"
          aria-pressed={lifted}
          disabled={state !== 'ready'}
          onClick={() => {
            apiRef.current?.setLift(!lifted);
            setLifted(!lifted);
          }}
        >
          <ArrowUp aria-hidden="true" /> Lift the parts
        </button>
        <button
          type="button"
          disabled={state !== 'ready'}
          onClick={() => {
            apiRef.current?.rebuild();
            setLifted(false);
          }}
        >
          <RotateCcw aria-hidden="true" /> Build again
        </button>
        <span className="b3d-hint">Drag to turn · click any part</span>
      </div>
    </div>
  );
}

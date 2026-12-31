'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Check, Copy, Palette as PaletteIcon, RotateCcw, X } from 'lucide-react';
import { PALETTES, STORAGE_KEY, TOOL_KEY, VAR_MAP, paletteCss, type Palette } from './palettes';

type Colors = Palette['colors'];

/**
 * Preview tool for trying colour palettes on the live site. Visible while developing, or on any
 * deployed page opened with ?palette (remembered in this browser until closed). Visitors never see it.
 */
const subscribe = () => () => {};
function toolEnabled() {
  if (process.env.NODE_ENV !== 'production') return true;
  if (new URLSearchParams(location.search).has('palette')) localStorage.setItem(TOOL_KEY, '1');
  return localStorage.getItem(TOOL_KEY) === '1';
}

function apply(c: Colors | null) {
  const root = document.documentElement.style;
  (Object.keys(VAR_MAP) as (keyof Colors)[]).forEach((k) => {
    if (c) root.setProperty(VAR_MAP[k], c[k]);
    else root.removeProperty(VAR_MAP[k]);
  });
}

function readSaved(): Colors | null {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? (JSON.parse(s) as Colors) : null;
  } catch {
    return null;
  }
}

/** A lighter tint of a hex colour, mixed towards white. */
function tint(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * amount));
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function PaletteSwitcher() {
  const enabled = useSyncExternalStore(subscribe, toolEnabled, () => false);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [colors, setColors] = useState<Colors>(() => (typeof window === 'undefined' ? PALETTES[0].colors : readSaved() ?? PALETTES[0].colors));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!enabled || hidden) return null;

  const choose = (c: Colors) => {
    setColors(c);
    apply(c);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
    setCopied(false);
  };
  const reset = () => {
    setColors(PALETTES[0].colors);
    apply(null);
    localStorage.removeItem(STORAGE_KEY);
  };
  const activeId = PALETTES.find((p) => JSON.stringify(p.colors) === JSON.stringify(colors))?.id ?? 'custom';
  const setCustom = (k: keyof Colors, v: string) => {
    const next = { ...colors, [k]: v };
    if (k === 'accent') {
      next.accentBright = tint(v, 0.35);
      next.accentWash = tint(v, 0.9);
    }
    choose(next);
  };

  return (
    <div className="pal" data-open={open || undefined}>
      {open ? (
        <div className="pal-panel" role="dialog" aria-label="Try a colour palette">
          <div className="pal-head">
            <b>Colour palette</b>
            <button type="button" className="pal-icon" onClick={() => setOpen(false)} aria-label="Close palette panel">
              <X aria-hidden="true" />
            </button>
          </div>

          <ul className="pal-list">
            {PALETTES.map((p) => (
              <li key={p.id}>
                <button type="button" aria-pressed={activeId === p.id} onClick={() => choose(p.colors)}>
                  <span className="pal-swatches" aria-hidden="true">
                    {[p.colors.paper, p.colors.ink, p.colors.accent, p.colors.accentBright].map((c, i) => (
                      <i key={i} style={{ background: c }} />
                    ))}
                  </span>
                  <span className="pal-name">{p.name}</span>
                  {activeId === p.id ? <Check className="pal-tick" aria-hidden="true" /> : null}
                </button>
              </li>
            ))}
          </ul>

          <p className="pal-sub">Fine-tune{activeId === 'custom' ? ' (custom)' : ''}</p>
          <div className="pal-custom">
            {(
              [
                ['accent', 'Accent'],
                ['paper', 'Background'],
                ['ink', 'Text'],
              ] as const
            ).map(([k, label]) => (
              <label key={k}>
                <input type="color" value={colors[k]} onChange={(e) => setCustom(k, e.target.value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="pal-actions">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(`:root {\n${paletteCss(colors)}\n}`);
                setCopied(true);
              }}
            >
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} {copied ? 'Copied' : 'Copy CSS'}
            </button>
            <button type="button" onClick={reset}>
              <RotateCcw aria-hidden="true" /> Reset
            </button>
          </div>
          <button
            type="button"
            className="pal-hide"
            onClick={() => {
              localStorage.removeItem(TOOL_KEY);
              setHidden(true);
            }}
          >
            Hide this tool
          </button>
        </div>
      ) : null}
      <button type="button" className="pal-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Colour palette">
        <PaletteIcon aria-hidden="true" />
        <span className="pal-dot" style={{ background: colors.accent }} />
      </button>
    </div>
  );
}

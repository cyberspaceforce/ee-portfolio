/** Colour palettes to try on the site. Each one sets the same CSS variables as :root in globals.css. */
export type Palette = {
  id: string;
  name: string;
  colors: {
    paper: string;
    paperBright: string;
    ink: string;
    inkSoft: string;
    muted: string;
    line: string;
    lineStrong: string;
    accent: string;
    accentBright: string;
    accentWash: string;
  };
};

export const PALETTES: Palette[] = [
  {
    id: 'electric',
    name: 'Electric (current)',
    colors: { paper: '#f5f3eb', paperBright: '#fbfaf5', ink: '#101722', inkSoft: '#4d5866', muted: '#7a8490', line: '#cfd4d6', lineStrong: '#aeb8bf', accent: '#0a65ff', accentBright: '#21a7ff', accentWash: '#eaf1fd' },
  },
  {
    id: 'blueprint',
    name: 'Blueprint navy',
    colors: { paper: '#eef2f7', paperBright: '#f8fafc', ink: '#0b1b33', inkSoft: '#44536b', muted: '#77839a', line: '#cdd5e0', lineStrong: '#a7b3c4', accent: '#1d4ed8', accentBright: '#3b82f6', accentWash: '#e6edfb' },
  },
  {
    id: 'pcb',
    name: 'PCB green',
    colors: { paper: '#f1f4ee', paperBright: '#fafcf7', ink: '#0f1a14', inkSoft: '#475a4e', muted: '#77877c', line: '#cfd9d0', lineStrong: '#a9b9ad', accent: '#0f8a4f', accentBright: '#22c07a', accentWash: '#e2f3e9' },
  },
  {
    id: 'copper',
    name: 'Copper',
    colors: { paper: '#f6f1ea', paperBright: '#fcf9f4', ink: '#1d1712', inkSoft: '#5b4e44', muted: '#8b7d70', line: '#dccfc1', lineStrong: '#bfae9c', accent: '#c2581b', accentBright: '#e8822f', accentWash: '#f8e9dc' },
  },
  {
    id: 'signal',
    name: 'Signal orange',
    colors: { paper: '#f4f4f2', paperBright: '#fbfbfa', ink: '#121212', inkSoft: '#4f4f4f', muted: '#808080', line: '#d6d6d3', lineStrong: '#b3b3ae', accent: '#f04e12', accentBright: '#ff8a3d', accentWash: '#fdeee6' },
  },
  {
    id: 'cyan',
    name: 'Graphite + cyan',
    colors: { paper: '#eceeef', paperBright: '#f7f8f8', ink: '#0d1114', inkSoft: '#49525a', muted: '#7b848c', line: '#cdd2d6', lineStrong: '#a8b0b7', accent: '#0e7c99', accentBright: '#22c3e6', accentWash: '#e0f4f8' },
  },
  {
    id: 'indigo',
    name: 'Indigo',
    colors: { paper: '#f4f3f8', paperBright: '#fbfaff', ink: '#15132b', inkSoft: '#4d4a66', muted: '#7d7a95', line: '#d4d2e2', lineStrong: '#b1aec8', accent: '#5b3df5', accentBright: '#8b6dff', accentWash: '#ece8fe' },
  },
];

export const VAR_MAP: Record<keyof Palette['colors'], string> = {
  paper: '--paper',
  paperBright: '--paper-bright',
  ink: '--ink',
  inkSoft: '--ink-soft',
  muted: '--muted',
  line: '--line',
  lineStrong: '--line-strong',
  accent: '--blue',
  accentBright: '--blue-bright',
  accentWash: '--blue-wash',
};

export const STORAGE_KEY = 'ee-palette';
export const TOOL_KEY = 'ee-palette-tool';

/** CSS text for a palette, ready to paste into :root in globals.css. */
export function paletteCss(c: Palette['colors']) {
  return (Object.keys(VAR_MAP) as (keyof Palette['colors'])[]).map((k) => `  ${VAR_MAP[k]}: ${c[k]};`).join('\n');
}

/**
 * Runs before the page paints, so a saved palette shows without a flash of the default colours.
 * Kept tiny and dependency-free because it is inlined into <head>.
 */
export const PALETTE_BOOT_SCRIPT = `(function(){try{var s=localStorage.getItem('${STORAGE_KEY}');if(!s)return;var c=JSON.parse(s),m=${JSON.stringify(VAR_MAP)},r=document.documentElement.style;for(var k in m)if(c[k])r.setProperty(m[k],c[k]);}catch(e){}})();`;

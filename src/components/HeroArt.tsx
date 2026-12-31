/** Original animated bench illustration for the hero: a controller, its traces and a scope trace. */
const TRACES = [
  'M150 120 H110 V70 H60',
  'M150 140 H90 V150 H40',
  'M150 160 H110 V215 H70',
  'M250 120 H290 V60 H345',
  'M250 140 H320 V140 H360',
  'M250 160 H285 V205 H340',
  'M180 105 V60 H200 V30',
  'M220 105 V75 H260 V38',
  'M200 195 V240',
];
const VIAS: [number, number][] = [
  [60, 70], [40, 150], [70, 215], [345, 60], [360, 140], [340, 205], [200, 30], [260, 38], [200, 240],
];

export function HeroArt() {
  return (
    <svg className="scope-art" viewBox="0 0 400 300" role="img" aria-label="Illustration of a controller board with signal traces">
      {/* crosshairs */}
      {[[24, 24], [376, 24]].map(([x, y]) => (
        <path key={`${x}${y}`} d={`M${x - 6} ${y}h12M${x} ${y - 6}v12`} stroke="#7a8490" strokeWidth="1" />
      ))}

      {/* copper pour hatch behind the controller */}
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0v6" stroke="#0a65ff" strokeWidth="1" opacity="0.18" />
        </pattern>
      </defs>
      <rect x="128" y="86" width="144" height="128" fill="url(#hatch)" stroke="#0a65ff" strokeOpacity="0.35" strokeDasharray="3 3" />

      {/* traces */}
      {TRACES.map((d) => (
        <path key={d} d={d} fill="none" stroke="#0a65ff" strokeWidth="2.2" strokeLinejoin="round" />
      ))}
      {TRACES.map((d) => (
        <path key={`p${d}`} className="art-pulse" d={d} fill="none" stroke="#21a7ff" strokeWidth="3.4" strokeLinecap="round" />
      ))}

      {/* vias */}
      {VIAS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="7" fill="#fbfaf5" stroke="#101722" strokeWidth="1.6" />
          <circle cx={x} cy={y} r="2.4" fill="#101722" />
        </g>
      ))}

      {/* controller */}
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={143} y={112 + i * 16} width="9" height="5" fill="#101722" />
            <rect x={248} y={112 + i * 16} width="9" height="5" fill="#101722" />
            <rect x={168 + i * 16} y={97} width="5" height="9" fill="#101722" />
            <rect x={168 + i * 16} y={194} width="5" height="9" fill="#101722" />
          </g>
        ))}
        <rect x="150" y="105" width="100" height="90" rx="3" fill="#101722" />
        <rect x="158" y="113" width="84" height="74" rx="1" fill="none" stroke="#21a7ff" strokeOpacity="0.5" />
        <circle cx="163" cy="118" r="2.6" fill="#21a7ff" />
        <text x="200" y="146" textAnchor="middle" fill="#fbfaf5" fontFamily="ui-monospace, Consolas, monospace" fontSize="15" fontWeight="700" letterSpacing="1">
          RE-01
        </text>
        <text x="200" y="164" textAnchor="middle" fill="#21a7ff" fontFamily="ui-monospace, Consolas, monospace" fontSize="7.5" letterSpacing="1.4">
          CTRL · 48V
        </text>
      </g>

      {/* labels */}
      <g fontFamily="ui-monospace, Consolas, monospace" fontSize="7.5" fill="#4d5866" letterSpacing="0.8">
        <text x="52" y="57">VBUS</text>
        <text x="24" y="136">CAN-H</text>
        <text x="30" y="238">GND</text>
        <text x="330" y="47">SPI</text>
        <text x="346" y="127">PWM</text>
        <text x="324" y="225">ADC</text>
      </g>

      {/* status LED */}
      <circle className="art-led" cx="290" cy="100" r="4" fill="#00a878" />
      <circle cx="290" cy="100" r="8" fill="none" stroke="#00a878" strokeOpacity="0.35" />

      {/* scope trace */}
      <g transform="translate(36 274)">
        <path d="M0 0H328" stroke="#cfd4d6" strokeWidth="1" />
        <path
          className="art-wave"
          d="M0 0 C 14 -16 28 -16 42 0 S 70 16 84 0 S 112 -16 126 0 S 154 16 168 0 S 196 -16 210 0 S 238 16 252 0 S 280 -16 294 0 S 322 16 328 6"
          fill="none"
          stroke="#0a65ff"
          strokeWidth="1.6"
        />
        <text x="328" y="-20" textAnchor="end" fontFamily="ui-monospace, Consolas, monospace" fontSize="7" fill="#7a8490" letterSpacing="1">
          CH1 · 2 V/div · 5 ms/div
        </text>
      </g>
    </svg>
  );
}

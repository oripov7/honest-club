// Original vintage-akademiya uslubidagi rasmlar (SVG): kitoblar, globus, parka, siyoh va shamchiroq.
// Hammasi shu loyiha uchun chizilgan; ranglar mavzuga (kun/tun) qarab o'zgaradi.

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 360 150" role="img" aria-hidden="true">
      <defs>
        <radialGradient id="globeFill" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#e9d6a6" />
          <stop offset="0.6" stopColor="#c9a868" />
          <stop offset="1" stopColor="#8a6a35" />
        </radialGradient>
        <radialGradient id="candleGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* shamdan tushgan yorug'lik (tunda ko'rinadi) */}
      <circle className="art-glow" cx="326" cy="70" r="62" fill="url(#candleGlow)" />

      {/* javon tokchasi */}
      <path d="M8 130 H352" stroke="var(--gold)" strokeWidth="1.5" />
      <path d="M8 134 H352" stroke="var(--gold)" strokeWidth="0.6" opacity="0.6" />

      {/* kitoblar uyumi */}
      <g>
        <rect x="18" y="104" width="136" height="26" rx="2" fill="#5a2a22" />
        <rect x="150" y="106" width="6" height="22" fill="#e8dcc0" />
        <path d="M34 104 V130 M44 104 V130 M128 104 V130 M138 104 V130" stroke="#c9a868" strokeWidth="1.6" />
        <rect x="62" y="111" width="48" height="10" rx="1" fill="#c9a868" opacity="0.9" />
        <rect x="34" y="80" width="116" height="24" rx="2" fill="#1b2d5b" />
        <rect x="146" y="82" width="6" height="20" fill="#e8dcc0" />
        <path d="M50 80 V104 M58 80 V104 M122 80 V104" stroke="#c9a868" strokeWidth="1.6" />
        <rect x="70" y="87" width="40" height="9" rx="1" fill="#c9a868" opacity="0.9" />
        <rect x="26" y="58" width="108" height="22" rx="2" fill="#b79a63" />
        <rect x="130" y="60" width="6" height="18" fill="#f1e7cc" />
        <path d="M42 58 V80 M50 58 V80 M112 58 V80" stroke="#6b4a2b" strokeWidth="1.6" />
        <rect x="62" y="64" width="38" height="9" rx="1" fill="#6b4a2b" opacity="0.85" />
      </g>

      {/* globus */}
      <g>
        <ellipse cx="206" cy="127" rx="26" ry="4" fill="#3a2a1d" />
        <rect x="203" y="102" width="6" height="25" fill="#3a2a1d" />
        <ellipse cx="206" cy="105" rx="14" ry="3.5" fill="#6b4a2b" />
        <circle cx="206" cy="66" r="38" fill="url(#globeFill)" stroke="#6b4a2b" strokeWidth="1.5" />
        <path d="M206 28 V104" stroke="#6b4a2b" strokeWidth="0.8" opacity="0.6" />
        <ellipse cx="206" cy="66" rx="38" ry="12" fill="none" stroke="#6b4a2b" strokeWidth="0.8" opacity="0.6" />
        <ellipse cx="206" cy="66" rx="16" ry="38" fill="none" stroke="#6b4a2b" strokeWidth="0.8" opacity="0.6" />
        <path d="M188 52 q8 -8 18 -4 q6 6 -2 12 q-8 2 -12 8 q-6 -6 -4 -16 Z" fill="#7d6a3c" opacity="0.75" />
        <path d="M214 72 q10 -4 16 4 q-2 10 -10 12 q-8 -4 -6 -16 Z" fill="#7d6a3c" opacity="0.75" />
        <path d="M170 66 a36 36 0 0 1 72 0" fill="none" stroke="var(--gold)" strokeWidth="2" transform="rotate(-18 206 66) translate(0 -4)" />
      </g>

      {/* siyohdon va par qalam */}
      <g>
        <rect x="262" y="108" width="26" height="22" rx="3" fill="#10203f" />
        <rect x="268" y="100" width="14" height="9" rx="1.5" fill="#c9a868" />
        <path d="M275 102 C 280 80, 300 52, 322 22 C 318 46, 304 76, 281 104 Z" fill="#efe6cf" stroke="#8a6a35" strokeWidth="1" />
        <path d="M275 102 C 290 76, 306 50, 322 22" fill="none" stroke="#8a6a35" strokeWidth="1.2" />
        <path d="M296 60 l8 -2 M290 70 l9 -2 M284 82 l8 -2 M303 48 l7 -3" stroke="#b79a63" strokeWidth="0.8" />
      </g>

      {/* sham */}
      <g>
        <ellipse cx="326" cy="127" rx="13" ry="3" fill="#3a2a1d" />
        <rect x="320" y="92" width="12" height="35" rx="1.5" fill="#f1e7cc" stroke="#b79a63" strokeWidth="0.8" />
        <path d="M326 91 v-4" stroke="#3a2a1d" strokeWidth="1" />
        <path className="flame" d="M326 86 C 320 78, 324 72, 326 66 C 328 72, 332 78, 326 86 Z" fill="#ffb347" />
      </g>
    </svg>
  );
}

const ic = { viewBox: '0 0 40 40', width: 34, height: 34, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

/** Mum bilan muhrlangan xat (test) */
export function IconLetter() {
  return (
    <svg {...ic}>
      <rect x="5" y="9" width="30" height="22" rx="2" />
      <path d="M5 11 L20 22 L35 11" />
      <circle cx="20" cy="23" r="5.5" fill="#8c2f2b" stroke="#5e1d1a" />
      <path d="M18 23 h4 M20 21 v4" stroke="#e8c9a8" strokeWidth="1.2" />
    </svg>
  );
}

/** Qasr (reyting) */
export function IconCastle() {
  return (
    <svg {...ic}>
      <path d="M6 34 V16 h5 v-4 h-1 l3 -4 l3 4 h-1 v4 h5 M20 16 h5 v-4 h-1 l3 -4 l3 4 h-1 v4 h5 V34 Z" />
      <path d="M17 34 v-8 a3 3 0 0 1 6 0 v8" />
      <path d="M6 34 H34" />
    </svg>
  );
}

/** Yarim oy va yulduz (Ramazon) */
export function IconMoon() {
  return (
    <svg {...ic}>
      <path d="M26 8 a13 13 0 1 0 6 22 a11 11 0 0 1 -6 -22 Z" />
      <path d="M31 10 l1.2 2.6 2.8 .4 -2 2 .5 2.8 -2.5 -1.4 -2.5 1.4 .5 -2.8 -2 -2 2.8 -.4 Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Kompas (sozlamalar) */
export function IconCompass() {
  return (
    <svg {...ic} width={18} height={18}>
      <circle cx="20" cy="20" r="14" />
      <path d="M20 9 L24 20 L20 31 L16 20 Z" fill="currentColor" stroke="none" opacity="0.85" />
      <circle cx="20" cy="20" r="2" fill="var(--bg)" stroke="currentColor" />
    </svg>
  );
}

/** Bezakli ajratgich */
export function Ornament() {
  return (
    <svg className="ornament" viewBox="0 0 200 14" aria-hidden="true">
      <path d="M2 7 H84 M116 7 H198" stroke="var(--gold)" strokeWidth="1" />
      <path d="M100 1 L106 7 L100 13 L94 7 Z" fill="var(--gold)" />
      <circle cx="88" cy="7" r="1.6" fill="var(--gold)" />
      <circle cx="112" cy="7" r="1.6" fill="var(--gold)" />
    </svg>
  );
}

/** Brend muhri (mum): H harfi va yarim oy */
export function Seal({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 2 l4 3 5 -1 2 5 5 2 -1 5 3 4 -3 4 1 5 -5 2 -2 5 -5 -1 -4 3 -4 -3 -5 1 -2 -5 -5 -2 1 -5 -3 -4 3 -4 -1 -5 5 -2 2 -5 5 1 Z" fill="#8c2f2b" stroke="#5e1d1a" strokeWidth="1" />
      <circle cx="20" cy="20" r="11" fill="none" stroke="#e8c9a8" strokeWidth="1" opacity="0.8" />
      <path d="M14 14 v12 M26 14 v12 M14 20 h12" stroke="#f0dcc0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

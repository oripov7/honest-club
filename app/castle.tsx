'use client';

// Original o'rta asr qasri (kul rang tosh, to'q ko'k plitkali tomlar).
// Reytingda yuqorida turgan ritsar qasrning yuqori qavatida turadi.

export type CastleItem = { key: string; label: string; sub: string; mine?: boolean };

const CAPS = [1, 2, 4, 6, 8, 9];
const WIDTHS = [70, 150, 250, 320, 360, 380];
const W = 400;
const TH = 86; // bitta qavat balandligi
const TOP = 118; // eng yuqori qavatgacha bo'lgan joy (tom va bayroq uchun)

function short(s: string): string {
  const t = s.replace(/^[^\p{L}\p{N}]+/u, '').trim();
  const first = t.split(/\s+/)[0] || t;
  return first.length > 7 ? first.slice(0, 6) + '…' : first;
}

function Knight({ x, y, rank, mine }: { x: number; y: number; rank: number; mine?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {mine && <circle cx="0" cy="-17" r="19" fill="#b08d57" opacity="0.28" />}
      {/* nayza va bayroqcha */}
      <line x1="11" y1="-4" x2="11" y2="-36" stroke="#3a3f4a" strokeWidth="1.4" />
      <path d="M11 -36 L20 -33 L11 -30 Z" fill="#b08d57" />
      {/* tana */}
      <rect x="-7" y="-20" width="14" height="15" rx="2" fill="#0b172b" />
      <rect x="-6" y="-5" width="5" height="5" fill="#0b172b" />
      <rect x="1" y="-5" width="5" height="5" fill="#0b172b" />
      {/* qalqon */}
      <path d="M-6 -18 H6 V-9 L0 -3 L-6 -9 Z" fill="#b08d57" stroke="#8a6a35" strokeWidth="0.8" />
      <text x="0" y="-9.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0b172b" fontFamily="DM Sans, sans-serif">
        {rank}
      </text>
      {/* dubulg'a */}
      <circle cx="0" cy="-26" r="6.2" fill="#c7cad1" stroke="#7d828c" strokeWidth="0.8" />
      <rect x="-4.6" y="-27" width="9.2" height="1.8" fill="#0b172b" />
      <path d="M0 -32 q4 -5 7 -1 q-3 1 -7 1 Z" fill="#b08d57" />
    </g>
  );
}

function Cone({ cx, baseY, w, h }: { cx: number; baseY: number; w: number; h: number }) {
  return (
    <g>
      <path d={`M${cx - w / 2} ${baseY} L${cx} ${baseY - h} L${cx + w / 2} ${baseY} Z`} fill="url(#tiles)" stroke="#0b172b" strokeWidth="1.2" />
      <path d={`M${cx - w / 2 - 3} ${baseY} H${cx + w / 2 + 3}`} stroke="#0b172b" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Battlements({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const out = [];
  for (let x = x0; x + 8 <= x1; x += 14) out.push(<rect key={x} x={x} y={y - 7} width="8" height="8" fill="url(#stone)" stroke="#6d727b" strokeWidth="0.6" />);
  return <g>{out}</g>;
}

export function Castle({ items, title }: { items: CastleItem[]; title?: string }) {
  const list = items.slice(0, 30);
  if (list.length === 0) return null;

  // qavatlar soni
  let tiers = 0;
  let cap = 0;
  while (cap < list.length && tiers < CAPS.length) cap += CAPS[tiers++];
  const H = TOP + tiers * TH + 26;
  const cx = W / 2;
  const topY = (i: number) => TOP + i * TH;

  // ritsarlarni qavatlarga taqsimlash
  const placed: { x: number; y: number; rank: number; it: CastleItem; tier: number }[] = [];
  let idx = 0;
  for (let i = 0; i < tiers; i++) {
    const k = Math.min(CAPS[i], list.length - idx);
    const inner = i === 0 ? 0 : WIDTHS[i] - 76;
    const sp = i === 0 ? 0 : inner / CAPS[i];
    for (let j = 0; j < k; j++) {
      const x = cx + (j - (k - 1) / 2) * sp;
      placed.push({ x, y: topY(i), rank: idx + 1, it: list[idx], tier: i });
      idx++;
    }
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={title ?? 'Castle'} style={{ display: 'block' }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8e2d1" />
          <stop offset="1" stopColor="#f3efe5" />
        </linearGradient>
        <pattern id="stone" width="26" height="14" patternUnits="userSpaceOnUse">
          <rect width="26" height="14" fill="#9096a0" />
          <path d="M0 7 H26 M0 0 H26 M13 0 V7 M0 7 V14 M26 7 V14" stroke="#767b85" strokeWidth="1" fill="none" />
          <path d="M1 1 H12 M14 8 H25" stroke="#a9aeb7" strokeWidth="0.8" />
        </pattern>
        <pattern id="tiles" width="10" height="8" patternUnits="userSpaceOnUse">
          <rect width="10" height="8" fill="#1b2d5b" />
          <path d="M0 4 q5 6 10 0 M-5 0 q5 6 10 0 M5 0 q5 6 10 0" stroke="#34508f" strokeWidth="1" fill="none" />
        </pattern>
      </defs>

      <rect width={W} height={H} rx="14" fill="url(#sky)" />

      {/* eng yuqori minora tomi va bayroq */}
      <line x1={cx} y1={TOP - 96} x2={cx} y2={TOP - 70} stroke="#3a3f4a" strokeWidth="1.6" />
      <path d={`M${cx} ${TOP - 96} L${cx + 22} ${TOP - 89} L${cx} ${TOP - 82} Z`} fill="#b08d57" />
      <Cone cx={cx} baseY={TOP - 22} w={74} h={50} />
      <rect x={cx - 31} y={TOP - 22} width="62" height="22" fill="url(#stone)" stroke="#6d727b" strokeWidth="0.8" />

      {/* qavatlar: pastdan tepaga */}
      {Array.from({ length: tiers }, (_, n) => tiers - 1 - n).map((i) => {
        const w = WIDTHS[i];
        const y = topY(i);
        const bodyH = i === tiers - 1 ? TH + 22 : TH + 6;
        const x0 = cx - w / 2;
        return (
          <g key={i}>
            {i > 0 && (
              <>
                {/* yon minoralar */}
                {[x0 + 14, x0 + w - 14].map((tx, k) => (
                  <g key={k}>
                    <rect x={tx - 14} y={y - 26} width="28" height={bodyH + 26} fill="url(#stone)" stroke="#6d727b" strokeWidth="0.8" />
                    <Cone cx={tx} baseY={y - 26} w={40} h={36} />
                    <path d={`M${tx - 3} ${y - 6} q3 -8 6 0 v10 h-6 Z`} fill="#0b172b" />
                  </g>
                ))}
              </>
            )}
            <rect x={x0} y={y} width={w} height={bodyH} fill="url(#stone)" stroke="#6d727b" strokeWidth="0.8" />
            <Battlements x0={x0 + (i > 0 ? 30 : 4)} x1={x0 + w - (i > 0 ? 30 : 4)} y={y} />
            <rect x={x0} y={y} width={w} height="3" fill="#6d727b" opacity="0.5" />
          </g>
        );
      })}

      {/* darvoza */}
      <path d={`M${cx - 20} ${topY(tiers - 1) + TH + 22} V${topY(tiers - 1) + TH - 22} q20 -26 40 0 V${topY(tiers - 1) + TH + 22} Z`} fill="#0b172b" stroke="#6d727b" strokeWidth="1" />
      <path d={`M${cx - 12} ${topY(tiers - 1) + TH + 22} V${topY(tiers - 1) + TH - 16} q12 -16 24 0 V${topY(tiers - 1) + TH + 22} Z`} fill="#b08d57" opacity="0.35" />

      {/* derazalar va yozuvlar */}
      {placed.map((p) => {
        const last = p.tier === tiers - 1;
        const nearGate = last && Math.abs(p.x - cx) < 26;
        return (
          <g key={`w${p.rank}`}>
            {!nearGate && (
              <>
                <path d={`M${p.x - 5} ${p.y + 50} v-12 q5 -9 10 0 v12 Z`} fill="#0b172b" opacity="0.88" />
                <path d={`M${p.x - 3} ${p.y + 50} v-8 q3 -6 6 0 v8 Z`} fill="#b08d57" opacity="0.4" />
              </>
            )}
            <text
              x={p.x}
              y={p.y + 12}
              textAnchor="middle"
              fontSize="8"
              fontWeight="600"
              fontFamily="DM Sans, sans-serif"
              fill={p.it.mine ? '#fff3d6' : '#f3efe5'}
              stroke="#0b172b"
              strokeWidth="2.2"
              paintOrder="stroke"
            >
              {short(p.it.label)}
            </text>
            <text
              x={p.x}
              y={p.y + 22}
              textAnchor="middle"
              fontSize="7.5"
              fontFamily="DM Sans, sans-serif"
              fill="#f6e3b8"
              stroke="#0b172b"
              strokeWidth="2"
              paintOrder="stroke"
            >
              {p.it.sub}
            </text>
          </g>
        );
      })}

      {/* ritsarlar eng oxirida (hamma narsaning oldida) */}
      {placed.map((p) => (
        <Knight key={`k${p.rank}`} x={p.x} y={p.y} rank={p.rank} mine={p.it.mine} />
      ))}
    </svg>
  );
}

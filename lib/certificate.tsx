import { ImageResponse } from 'next/og';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { tierOf, type Lang } from './quiz';
import { t } from './i18n';

const ASSETS = path.join(process.cwd(), 'assets');

type FontDef = { name: string; data: Buffer; weight: 500 | 600 | 700; style: 'normal' };
let fontCache: FontDef[] | null = null;
let bgCache: string | null = null;

function loadFonts(): FontDef[] {
  if (!fontCache) {
    const read = (f: string) => fs.readFileSync(path.join(ASSETS, 'fonts', f));
    // Har bir yozuv to'plami (lotin, lotin-kengaytma, kirill) alohida nom bilan beriladi,
    // chunki Satori bir xil nomli shriftlarni aralashtirib ishlata olmaydi.
    const sets: [string, string][] = [['', 'latin'], ['Ext', 'latin-ext'], ['Cyr', 'cyrillic']];
    // Qozoq harflari (ә ғ қ ң ө ұ ү һ і) va arab yozuvi (arab, fors) uchun qo'shimcha shriftlar
    const extra: [string, string][] = [['NotoSerifCyrExt', 'noto-serif-cyrillic-ext'], ['NaskhAr', 'markazi-text-arabic']];
    fontCache = [];
    for (const [n, s] of sets) {
      for (const w of [500, 600] as const) {
        fontCache.push({ name: 'Playfair' + n, data: read(`playfair-display-${s}-${w}-normal.woff`), weight: w, style: 'normal' });
      }
    }
    for (const [name, file] of extra) {
      for (const w of [500, 600] as const) fontCache.push({ name, data: read(`${file}-${w}-normal.woff`), weight: w, style: 'normal' });
    }
    // Foiz raqamlari uchun: tekis (lining) raqamli klassik shrift
    fontCache.push({ name: 'Cinzel', data: read('cinzel-latin-700-normal.woff'), weight: 700, style: 'normal' });
  }
  return fontCache;
}

function loadBackground(): string {
  if (!bgCache) bgCache = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ASSETS, 'cert-bg.jpg')).toString('base64');
  return bgCache;
}

/** Sertifikatga sig'maydigan belgilarni (emoji, boshqa yozuvlar) olib tashlaydi */
export function cleanName(raw: string, fallback: string): string {
  const s = (raw ?? '')
    .replace(/[ʻʼ‘´`']/g, '’')
    .replace(/[^\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Arabic}\p{M}\p{N}\s’.\-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  const clipped = s.length > 22 ? s.slice(0, 21).trimEnd() + '.' : s;
  return clipped || fallback;
}

const fit = (text: string, max: number, min: number, width: number, k = 0.56) =>
  Math.max(min, Math.min(max, Math.floor(width / (Math.max(text.length, 1) * k))));

const FF = 'Playfair, PlayfairExt, PlayfairCyr, NotoSerifCyrExt, NaskhAr';
const INK = '#0B172B';
const GOLD = '#B08D57';
const GOLD_INK = '#7F6130';
const MUTED = '#4F586B';

export type CertInput = {
  guesser: string;
  owner: string;
  score: number;
  total: number;
  percent: number;
  lang: Lang;
  date: string; // DD.MM.YYYY
  bot: string | null;
};

/** 1080x1920 (Story o'lchami) JPEG sertifikat */
export async function renderCertificate(i: CertInput): Promise<Buffer> {
  const L = i.lang;
  const RTL = L === 'ar' || L === 'fa';
  const SC = RTL ? 1.3 : 1; // arab yozuvi bir xil o'lchamda kichikroq ko'rinadi
  const T = (k: string) => t(L, k).replace(/[\u200C\u064B]/g, ''); // shrift bu belgilarni chizolmaydi
  const LS = (n: number) => (RTL ? 0 : n); // harflar orasi arabchada bo'lmasligi kerak (harflar ulanadi)
  const g = cleanName(i.guesser, T('certFriend'));
  const o = cleanName(i.owner, T('certFriend'));
  const tier = T(`tier${tierOf(i.percent)}`);
  const title = T('certTitle').toUpperCase();

  const label = (text: string) => (
    <div style={{ display: 'flex', fontFamily: FF, fontWeight: 500, fontSize: Math.round(26 * SC), letterSpacing: LS(9), color: MUTED, textTransform: 'uppercase' }}>
      {text}
    </div>
  );
  const divider = (
    <div style={{ display: 'flex', alignItems: 'center', margin: '34px 0' }}>
      <div style={{ display: 'flex', width: 110, height: 2, background: GOLD }} />
      <div style={{ display: 'flex', width: 14, height: 14, background: GOLD, transform: 'rotate(45deg)', margin: '0 20px' }} />
      <div style={{ display: 'flex', width: 110, height: 2, background: GOLD }} />
    </div>
  );

  const el = (
    <div style={{ width: 1080, height: 1920, display: 'flex', position: 'relative' }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={loadBackground()} width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '190px 110px 170px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontFamily: FF, fontWeight: 500, fontSize: Math.round(30 * SC), letterSpacing: LS(20), color: GOLD_INK }}>
            Oakland Academy
          </div>
          <div
            style={{
              display: 'flex',
              fontFamily: FF,
              fontWeight: 600,
              fontSize: Math.round(fit(title, 58, 38, 860, 0.78) * SC),
              letterSpacing: LS(6),
              color: INK,
              marginTop: 44,
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {label(T('certAwarded'))}
          <div style={{ display: 'flex', fontFamily: FF, fontWeight: 600, fontSize: Math.round(fit(g, 100, 54, 860) * SC), color: INK, marginTop: 14, whiteSpace: 'nowrap' }}>
            {g}
          </div>
          {divider}
          {label(T('certKnows'))}
          <div style={{ display: 'flex', fontFamily: FF, fontWeight: 600, fontSize: Math.round(fit(o, 100, 54, 860) * SC), color: INK, marginTop: 14, whiteSpace: 'nowrap' }}>
            {o}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontFamily: 'Cinzel', fontWeight: 700, fontSize: 300, lineHeight: 1.05, color: INK }}>
            {`${i.percent}%`}
          </div>
          <div
            style={{
              display: 'flex',
              fontFamily: FF,
              fontWeight: 500,
              fontSize: Math.round(fit(tier, 50, 34, 860, 0.62) * SC),
              letterSpacing: LS(4),
              color: GOLD_INK,
              marginTop: 14,
              whiteSpace: 'nowrap',
              textTransform: 'uppercase',
            }}
          >
            {tier}
          </div>
          <div style={{ display: 'flex', fontFamily: FF, fontWeight: 500, fontSize: Math.round(28 * SC), letterSpacing: LS(5), color: MUTED, marginTop: 34 }}>
            {`${i.score} / ${i.total}  ·  ${i.date}`}
          </div>
        </div>

        <div style={{ display: 'flex', fontFamily: FF, fontWeight: 500, fontSize: Math.round(32 * SC), letterSpacing: LS(5), color: GOLD_INK }}>
          {i.bot ? `@${i.bot}` : 'Oakland Academy'}
        </div>
      </div>
    </div>
  );

  const png = Buffer.from(await new ImageResponse(el, { width: 1080, height: 1920, fonts: loadFonts() }).arrayBuffer());
  return sharp(png).flatten({ background: '#F3EFE5' }).jpeg({ quality: 92 }).toBuffer();
}

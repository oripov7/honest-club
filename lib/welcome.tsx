import { ImageResponse } from 'next/og';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { cleanName } from './certificate';

const ASSETS = path.join(process.cwd(), 'assets');
const FF = 'Playfair, PlayfairExt, PlayfairCyr, NotoSerifCyrExt, NaskhAr';
const NAME_FF = 'Italianno, ' + FF;
const isLatin = (s: string) => /^[\p{Script=Latin}\s’.\-]+$/u.test(s);

type FontDef = { name: string; data: Buffer; weight: 400 | 500 | 600; style: 'normal' };
let fonts: FontDef[] | null = null;
function loadFonts(): FontDef[] {
  if (!fonts) {
    const read = (f: string) => fs.readFileSync(path.join(ASSETS, 'fonts', f));
    fonts = [{ name: 'Italianno', data: read('italianno-latin-400-normal.woff'), weight: 400, style: 'normal' }];
    for (const [n, s] of [['', 'latin'], ['Ext', 'latin-ext'], ['Cyr', 'cyrillic']] as const) {
      for (const w of [500, 600] as const) {
        fonts.push({ name: 'Playfair' + n, data: read(`playfair-display-${s}-${w}-normal.woff`), weight: w, style: 'normal' });
      }
    }
    for (const [name, file] of [['NotoSerifCyrExt', 'noto-serif-cyrillic-ext'], ['NaskhAr', 'markazi-text-arabic']] as const) {
      for (const w of [500, 600] as const) {
        fonts.push({ name, data: read(`${file}-${w}-normal.woff`), weight: w, style: 'normal' });
      }
    }
  }
  return fonts;
}

/** Rasm manzili taxmin qilinmasligi uchun imzo (ismni begonalar ko'ra olmasin) */
export function welcomeSig(tgId: number): string {
  const key = process.env.TELEGRAM_WEBHOOK_SECRET ?? 'x';
  return crypto.createHmac('sha256', key).update(`welcome:${tgId}`).digest('hex').slice(0, 16);
}

function findLetterPath(): string | null {
  const candidates = [
    path.join(process.cwd(), 'public', 'custom-letter.jpg'),
    path.join(process.cwd(), 'custom-letter.jpg'),
    path.join(process.cwd(), 'assets', 'custom-letter.jpg'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export async function renderWelcome(rawName: string): Promise<Buffer> {
  const name = cleanName(rawName, 'Friend');
  const displayName = `${name},`;
  const latin = isLatin(name);

  const letterPath = findLetterPath();
  if (!letterPath) {
    throw new Error('custom-letter.jpg topilmadi');
  }

  const letterBuf = fs.readFileSync(letterPath);
  const meta = await sharp(letterBuf).metadata();
  const w = meta.width ?? 600;
  const h = meta.height ?? 866;
  const bgBase64 = `data:image/jpeg;base64,${letterBuf.toString('base64')}`;

  // "Dear" yozuvi rasmning chap tomonida (~20.5% x, ~35.2% y) joylashgan
  const leftPx = Math.round(w * 0.21);
  const topPx = Math.round(h * 0.345);
  const baseSize = latin ? Math.round(h * 0.044) : Math.round(h * 0.032);
  const fontSize =
    displayName.length > 12
      ? Math.max(18, Math.round(baseSize * (12 / displayName.length)))
      : baseSize;

  const el = (
    <div
      style={{
        width: w,
        height: h,
        display: 'flex',
        position: 'relative',
      }}
    >
      <img
        src={bgBase64}
        width={w}
        height={h}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: w,
          height: h,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: leftPx,
          top: topPx,
          display: 'flex',
          fontSize,
          color: '#1f1a16',
          fontFamily: latin ? NAME_FF : FF,
          fontWeight: latin ? 400 : 600,
        }}
      >
        {displayName}
      </div>
    </div>
  );

  const png = Buffer.from(await new ImageResponse(el, { width: w, height: h, fonts: loadFonts() }).arrayBuffer());
  return sharp(png).flatten({ background: '#e7d3aa' }).jpeg({ quality: 92 }).toBuffer();
}

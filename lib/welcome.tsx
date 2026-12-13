import { ImageResponse } from 'next/og';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { cleanName } from './certificate';
import { BRAND } from './config';

const ASSETS = path.join(process.cwd(), 'assets');
const FF = 'Playfair, PlayfairExt, PlayfairCyr, NotoSerifCyrExt, NaskhAr';
// Ism uchun qo'lyozma shrift (faqat lotin); boshqa yozuvlar avtomatik Playfair'ga o'tadi
const NAME_FF = 'Italianno, ' + FF;
const isLatin = (s: string) => /^[\p{Script=Latin}\s’.\-]+$/u.test(s);

type FontDef = { name: string; data: Buffer; weight: 400 | 500 | 600; style: 'normal' };
let fonts: FontDef[] | null = null;
function loadFonts(): FontDef[] {
  if (!fonts) {
    const read = (f: string) => fs.readFileSync(path.join(ASSETS, 'fonts', f));
    fonts = [{ name: 'Italianno', data: read('italianno-latin-400-normal.woff'), weight: 400, style: 'normal' }];
    for (const [n, s] of [['', 'latin'], ['Ext', 'latin-ext'], ['Cyr', 'cyrillic']] as const) {
      for (const w of [500, 600] as const) fonts.push({ name: 'Playfair' + n, data: read(`playfair-display-${s}-${w}-normal.woff`), weight: w, style: 'normal' });
    }
    for (const [name, file] of [['NotoSerifCyrExt', 'noto-serif-cyrillic-ext'], ['NaskhAr', 'markazi-text-arabic']] as const) {
      for (const w of [500, 600] as const) fonts.push({ name, data: read(`${file}-${w}-normal.woff`), weight: w, style: 'normal' });
    }
  }
  return fonts;
}

/** Rasm manzili taxmin qilinmasligi uchun imzo (ismni begonalar ko'ra olmasin) */
export function welcomeSig(tgId: number): string {
  const key = process.env.TELEGRAM_WEBHOOK_SECRET ?? 'x';
  return crypto.createHmac('sha256', key).update(`welcome:${tgId}`).digest('hex').slice(0, 16);
}

export async function renderWelcome(rawName: string): Promise<Buffer> {
  const name = cleanName(rawName, 'Friend');
  const latin = isLatin(name);
  const size = latin
    ? Math.max(60, Math.min(150, Math.floor(780 / (name.length * 0.43))))
    : Math.max(40, Math.min(104, Math.floor(760 / (name.length * 0.7))));

  const el = (
    <div
      style={{
        width: 1080,
        height: 1350,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(160deg, #0b172b 0%, #162a4d 100%)',
        fontFamily: FF,
      }}
    >
      <div
        style={{
          width: 900,
          height: 1150,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          background: 'linear-gradient(170deg, #f6edd3 0%, #ecdcb3 60%, #e2cd9c 100%)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
          borderRadius: 6,
        }}
      >
        <div style={{ position: 'absolute', left: 22, top: 22, right: 22, bottom: 22, border: '3px solid #B08D57', display: 'flex' }} />
        <div style={{ position: 'absolute', left: 36, top: 36, right: 36, bottom: 36, border: '1px solid #B08D57', display: 'flex' }} />

        <div style={{ display: 'flex', marginTop: 120, fontSize: 30, letterSpacing: 10, color: '#7F6130', fontWeight: 600 }}>
          {BRAND.toUpperCase()}
        </div>
        <div style={{ display: 'flex', width: 220, height: 2, background: '#B08D57', marginTop: 22 }} />

        <div style={{ display: 'flex', marginTop: 70, fontSize: 46, color: '#4F586B', fontWeight: 500 }}>Dear</div>
        <div style={{ display: 'flex', marginTop: 14, fontSize: size, color: '#0B172B', fontFamily: latin ? NAME_FF : FF, fontWeight: latin ? 400 : 600, maxWidth: 780, justifyContent: 'center' }}>
          {name},
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 50, fontSize: 40, color: '#2a3550', fontWeight: 500, lineHeight: 1.45 }}>
          <div style={{ display: 'flex' }}>We are delighted to inform you</div>
          <div style={{ display: 'flex' }}>that you have been accepted to</div>
          <div style={{ display: 'flex', marginTop: 18, fontSize: 58, fontWeight: 600, color: '#7F6130' }}>{BRAND}</div>
        </div>

        <div style={{ display: 'flex', marginTop: 40, fontSize: 36, color: '#4F586B', fontWeight: 500 }}>Congratulations!</div>

        <div
          style={{
            display: 'flex',
            position: 'absolute',
            bottom: 70,
            width: 130,
            height: 130,
            borderRadius: 65,
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at 35% 30%, #b8453f 0%, #8c2f2b 55%, #5e1d1a 100%)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
            border: '4px solid #6e2420',
          }}
        >
          <div style={{ display: 'flex', width: 96, height: 96, borderRadius: 48, border: '2px solid rgba(240,220,192,0.7)', alignItems: 'center', justifyContent: 'center', color: '#f0dcc0', fontSize: 48, fontWeight: 600 }}>
            HL
          </div>
        </div>
      </div>
    </div>
  );

  const png = Buffer.from(await new ImageResponse(el, { width: 1080, height: 1350, fonts: loadFonts() }).arrayBuffer());
  return sharp(png).flatten({ background: '#0b172b' }).jpeg({ quality: 92 }).toBuffer();
}

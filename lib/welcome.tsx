import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { cleanName } from './certificate';

function escapeXml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/** Rasm manzili taxmin qilinmasligi uchun imzo (ismni begonalar ko'ra olmasin) */
export function welcomeSig(tgId: number): string {
  const key = process.env.TELEGRAM_WEBHOOK_SECRET ?? 'x';
  return crypto.createHmac('sha256', key).update(`welcome:${tgId}`).digest('hex').slice(0, 16);
}

function findLetterPath(): string | null {
  const candidates = [
    path.join(process.cwd(), 'custom-letter.jpg'),
    path.join(process.cwd(), 'public', 'custom-letter.jpg'),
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
  const letterPath = findLetterPath();

  if (!letterPath) {
    return sharp({
      create: { width: 800, height: 1100, channels: 3, background: '#ead8b1' },
    })
      .jpeg({ quality: 90 })
      .toBuffer();
  }

  const base = sharp(letterPath);
  const meta = await base.metadata();
  const w = meta.width ?? 800;
  const h = meta.height ?? 1100;

  // "Dear" yozuvi rasmning chap tomonida (taxminan ~20% x, ~38% y) joylashgan.
  // Ismni "Dear"ning o'ng tomoniga qo'yamiz.
  const xPos = Math.round(w * 0.21);
  const yPos = Math.round(h * 0.382);
  const maxWidth = Math.round(w * 0.66);
  const baseFontSize = Math.max(22, Math.round(h * 0.032));
  const fontSize =
    displayName.length > 14
      ? Math.max(18, Math.round(baseFontSize * (14 / displayName.length)))
      : baseFontSize;

  const svg = Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <text
        x="${xPos}"
        y="${yPos}"
        textLength="${Math.min(maxWidth, Math.round(displayName.length * fontSize * 0.52))}"
        lengthAdjust="spacingAndGlyphs"
        font-family="Georgia, 'Times New Roman', serif"
        font-style="italic"
        font-weight="600"
        font-size="${fontSize}"
        fill="#1e1b18"
      >${escapeXml(displayName)}</text>
    </svg>`,
  );

  return base
    .composite([{ input: svg, top: 0, left: 0 }])
    .jpeg({ quality: 92 })
    .toBuffer();
}

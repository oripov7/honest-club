import { NextResponse } from 'next/server';
import { verifyInitData } from './auth';
import { db } from './db';
import { normLang, type Lang } from './quiz';
import { t } from './i18n';

export type UserRow = {
  tg_id: number;
  first_name: string | null;
  username: string | null;
  tz: string;
  privacy: 'private' | 'summary' | 'full';
  reminders_on: boolean;
  lang: Lang;
};

const COLS = 'tg_id, first_name, username, tz, privacy, reminders_on, lang';

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { 'cache-control': 'no-store' } });
}

export function fail(message: string, status = 400) {
  return json({ error: message }, status);
}

/** Foydalanuvchining tilida xato xabari */
export function failT(user: { lang: Lang }, key: string, status = 400) {
  return fail(t(user.lang, key), status);
}

/**
 * Foydalanuvchini bazada topadi yoki yaratadi. Yangi foydalanuvchining tili Telegram
 * tilidan aniqlanadi, keyin esa uning o'z tanlovi saqlanadi.
 */
export async function ensureUser(from: {
  id: number;
  first_name?: string;
  username?: string;
  language_code?: string;
}): Promise<UserRow | null> {
  const now = new Date().toISOString();
  const upd = await db()
    .from('users')
    .update({ first_name: from.first_name ?? null, username: from.username ?? null, last_seen_at: now })
    .eq('tg_id', from.id)
    .select(COLS)
    .maybeSingle();
  if (upd.error) return null;
  if (upd.data) return upd.data as UserRow;

  const ins = await db()
    .from('users')
    .insert({
      tg_id: from.id,
      first_name: from.first_name ?? null,
      username: from.username ?? null,
      lang: normLang(from.language_code),
      last_seen_at: now,
    })
    .select(COLS)
    .single();
  if (!ins.error && ins.data) return ins.data as UserRow;

  // bir vaqtda ikkita so'rov kelsa, ikkinchisi shu yerga tushadi
  const again = await db().from('users').select(COLS).eq('tg_id', from.id).maybeSingle();
  return (again.data as UserRow) ?? null;
}

/**
 * Har bir so'rovda: Telegram imzosini tekshiramiz, foydalanuvchini bazaga yozamiz/yangilaymiz.
 * Muvaffaqiyatsiz bo'lsa tayyor javob (Response) qaytaradi.
 */
export async function authed(req: Request): Promise<{ user: UserRow } | Response> {
  const token = process.env.TELEGRAM_BOT_TOKEN ?? '';
  const initData = req.headers.get('x-tg-init-data') ?? '';
  const tgUser = verifyInitData(initData, token);
  if (!tgUser) return fail(t('uz', 'errAuth'), 401);

  const user = await ensureUser(tgUser);
  if (!user) return fail('Bazaga ulanishda xatolik', 500);
  return { user };
}

export function displayName(u: { first_name: string | null; username: string | null }): string {
  return u.first_name?.trim() || (u.username ? '@' + u.username : 'Foydalanuvchi');
}

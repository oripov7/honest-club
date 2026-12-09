import { NextResponse } from 'next/server';
import { verifyInitData } from './auth';
import { db } from './db';

export type UserRow = {
  tg_id: number;
  first_name: string | null;
  username: string | null;
  tz: string;
  privacy: 'private' | 'summary' | 'full';
  reminders_on: boolean;
};

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { 'cache-control': 'no-store' } });
}

export function fail(message: string, status = 400) {
  return json({ error: message }, status);
}

/**
 * Har bir so'rovda: Telegram imzosini tekshiramiz, foydalanuvchini bazaga yozamiz/yangilaymiz.
 * Muvaffaqiyatsiz bo'lsa tayyor javob (Response) qaytaradi.
 */
export async function authed(req: Request): Promise<{ user: UserRow } | Response> {
  const token = process.env.TELEGRAM_BOT_TOKEN ?? '';
  const initData = req.headers.get('x-tg-init-data') ?? '';
  const tgUser = verifyInitData(initData, token);
  if (!tgUser) return fail('Kirish tasdiqlanmadi. Ilovani Telegram ichidan oching.', 401);

  const { data, error } = await db()
    .from('users')
    .upsert(
      {
        tg_id: tgUser.id,
        first_name: tgUser.first_name ?? null,
        username: tgUser.username ?? null,
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: 'tg_id' },
    )
    .select('tg_id, first_name, username, tz, privacy, reminders_on')
    .single();
  if (error || !data) return fail('Bazaga ulanishda xatolik: ' + (error?.message ?? ''), 500);
  return { user: data as UserRow };
}

export function displayName(u: { first_name: string | null; username: string | null }): string {
  return u.first_name?.trim() || (u.username ? '@' + u.username : 'Foydalanuvchi');
}

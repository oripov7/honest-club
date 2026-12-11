import { db } from './db';
import { OWNER_IDS, SEASON_YEAR } from './config';
import { todayIn } from './dates';

export const isOwner = (tgId: number): boolean => OWNER_IDS.includes(tgId);

/** Ramazon bo'limi ochiqmi: Ramazon davrida hamma uchun, boshqa paytda faqat ilova egasi uchun */
export async function ramazonOpen(user: { tg_id: number; tz: string }): Promise<boolean> {
  if (isOwner(user.tg_id)) return true;
  const { data } = await db().from('seasons').select('ramadan_start, ramadan_end').eq('year', SEASON_YEAR).maybeSingle();
  const start = data?.ramadan_start as string | undefined;
  const end = data?.ramadan_end as string | undefined;
  const today = todayIn(user.tz);
  return !!start && !!end && today >= start && today <= end;
}

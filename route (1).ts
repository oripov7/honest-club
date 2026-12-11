import { authed, displayName, fail, json } from '@/lib/api';
import { db, fetchFasts } from '@/lib/db';
import { LOOKBACK_DAYS, SEASON_YEAR, STREAK_THRESHOLD, TEST_MODE } from '@/lib/config';
import { addDays, todayIn } from '@/lib/dates';
import { groupStreak, userStreak } from '@/lib/streak';
import type { GroupMember, GroupResponse } from '@/lib/shared';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Guruh sahifasi: seriya va a'zolar reytingi (faqat guruh a'zosi ko'ra oladi) */
export async function GET(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!UUID.test(id)) return fail('Guruh topilmadi', 404);

  const { data: mine } = await db()
    .from('group_members')
    .select('user_id')
    .eq('group_id', id)
    .eq('user_id', user.tg_id)
    .maybeSingle();
  if (!mine) return fail('Siz bu guruh a\'zosi emassiz', 403);

  const [{ data: group }, { data: memRows }, { data: season }] = await Promise.all([
    db().from('fast_groups').select('id, name, kind, invite_code').eq('id', id).maybeSingle(),
    db().from('group_members').select('user_id, role').eq('group_id', id),
    db().from('seasons').select('ramadan_start, ramadan_end').eq('year', SEASON_YEAR).maybeSingle(),
  ]);
  if (!group || !memRows) return fail('Guruh topilmadi', 404);

  const ids = memRows.map((m: any) => m.user_id as number);
  const { data: people, error: pErr } = await db()
    .from('users')
    .select('tg_id, first_name, username, privacy')
    .in('tg_id', ids);
  if (pErr) return fail('Xatolik', 500);

  const today = todayIn(user.tz);
  const start: string | null = season?.ramadan_start ?? null;
  const from = TEST_MODE || !start ? addDays(today, -LOOKBACK_DAYS) : start;
  const rows = await fetchFasts(ids, from, today);

  // Har bir odam uchun: tutgan kunlar, belgilangan kunlar (uzrli ham) va bugungi holat
  const fastedCount = new Map<number, number>();
  const doneDays = new Map<number, Set<string>>();
  for (const r of rows) {
    if (r.status === 'fasted') fastedCount.set(r.user_id, (fastedCount.get(r.user_id) ?? 0) + 1);
    if (r.status === 'fasted' || r.status === 'excused') {
      let s = doneDays.get(r.user_id);
      if (!s) {
        s = new Set();
        doneDays.set(r.user_id, s);
      }
      s.add(r.fast_date);
    }
  }

  const streak = groupStreak(rows, ids.length, today, STREAK_THRESHOLD, LOOKBACK_DAYS);
  const doneTodayCount = ids.filter((uid) => doneDays.get(uid)?.has(today)).length;

  const byId = new Map<number, any>((people ?? []).map((p: any) => [p.tg_id, p]));
  const members: GroupMember[] = memRows.map((m: any) => {
    const p = byId.get(m.user_id);
    const isMe = m.user_id === user.tg_id;
    const hidden = (p?.privacy ?? 'summary') === 'private' && !isMe;
    const days = doneDays.get(m.user_id) ?? new Set<string>();
    return {
      id: m.user_id,
      name: hidden ? 'Yashirin a\'zo' : p ? displayName(p) : 'Foydalanuvchi',
      isMe,
      role: m.role,
      hidden,
      fasted: hidden ? null : fastedCount.get(m.user_id) ?? 0,
      streak: hidden ? null : userStreak(days, today, LOOKBACK_DAYS),
      doneToday: hidden ? null : days.has(today),
    };
  });

  const body: GroupResponse = {
    group: { id: group.id, name: group.name, kind: group.kind, inviteCode: group.invite_code, members: ids.length },
    streak,
    doneTodayCount,
    threshold: STREAK_THRESHOLD,
    members,
  };
  return json(body);
}

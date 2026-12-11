import { isOwner } from '@/lib/ramazon';
import { authed, displayName, json, fail } from '@/lib/api';
import { db } from '@/lib/db';
import { MINIAPP_SHORT_NAME, RETRY_SUM_LABEL, SEASON_YEAR, STARS_PRICE, TEST_MODE } from '@/lib/config';
import { botUsername } from '@/lib/telegram';
import { diffDays, todayIn } from '@/lib/dates';
import type { GroupSummary, MeResponse, SeasonInfo } from '@/lib/shared';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;
  const today = todayIn(user.tz);

  // Davlat Vercel orqali taxminan aniqlanadi (IP saqlanmaydi). Faqat bo'sh bo'lsa yoziladi.
  const country = (req.headers.get('x-vercel-ip-country') ?? '').toUpperCase();
  if (/^[A-Z]{2}$/.test(country)) {
    await db().from('users').update({ country }).eq('tg_id', user.tg_id).is('country', null);
  }

  const [seasonRes, fastRes, memRes] = await Promise.all([
    db().from('seasons').select('ramadan_start, ramadan_end').eq('year', SEASON_YEAR).maybeSingle(),
    db().from('fasts').select('status').eq('user_id', user.tg_id).eq('fast_date', today).maybeSingle(),
    db()
      .from('group_members')
      .select('role, fast_groups(id, name, kind, is_archived)')
      .eq('user_id', user.tg_id),
  ]);
  if (seasonRes.error || fastRes.error || memRes.error) {
    return fail('Ma\'lumotni o\'qishda xatolik', 500);
  }

  const start: string | null = seasonRes.data?.ramadan_start ?? null;
  const end: string | null = seasonRes.data?.ramadan_end ?? null;
  const inSeason = !!start && !!end && today >= start && today <= end;
  const season: SeasonInfo = {
    start,
    end,
    inSeason,
    dayNumber: inSeason && start ? diffDays(today, start) + 1 : null,
    daysUntil: start && today < start ? diffDays(start, today) : null,
  };

  const rows = ((memRes.data ?? []) as any[]).filter((r) => r.fast_groups && !r.fast_groups.is_archived);
  const ids = rows.map((r) => r.fast_groups.id as string);
  const counts = new Map<string, number>();
  if (ids.length > 0) {
    const { data: all, error } = await db().from('group_members').select('group_id').in('group_id', ids);
    if (error) return fail('Guruhlarni o\'qishda xatolik', 500);
    for (const m of (all ?? []) as { group_id: string }[]) {
      counts.set(m.group_id, (counts.get(m.group_id) ?? 0) + 1);
    }
  }
  const groups: GroupSummary[] = rows.map((r) => ({
    id: r.fast_groups.id,
    name: r.fast_groups.name,
    kind: r.fast_groups.kind,
    role: r.role,
    members: counts.get(r.fast_groups.id) ?? 1,
  }));

  // Davlat va viloyat (reyting SQL'i ishga tushirilmagan bo'lsa, null bo'ladi)
  const loc = await db().from('users').select('country, region_code').eq('tg_id', user.tg_id).maybeSingle();

  // Oxirgi testim va uni nechta do'st yechgani
  let quiz: MeResponse['quiz'] = null;
  const { data: lastQuiz } = await db()
    .from('quizzes')
    .select('id, code')
    .eq('owner_id', user.tg_id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastQuiz) {
    const { data: who } = await db().from('quiz_attempts').select('guesser_id').eq('quiz_id', lastQuiz.id).limit(5000);
    quiz = { code: lastQuiz.code, attempts: new Set((who ?? []).map((w: { guesser_id: number }) => w.guesser_id)).size };
  }

  const body: MeResponse = {
    me: {
      id: user.tg_id,
      name: displayName(user),
      privacy: user.privacy,
      remindersOn: user.reminders_on,
      lang: user.lang,
      isOwner: isOwner(user.tg_id),
      ramazonOpen: isOwner(user.tg_id) || season.inSeason,
      country: (loc.data?.country as string | null) ?? null,
      region: (loc.data?.region_code as string | null) ?? null,
    },
    today,
    todayStatus: (fastRes.data?.status as MeResponse['todayStatus']) ?? null,
    season,
    testMode: TEST_MODE,
    botUsername: await botUsername(),
    appShortName: MINIAPP_SHORT_NAME,
    price: { stars: STARS_PRICE, sum: RETRY_SUM_LABEL },
    quiz,
    groups,
  };
  return json(body);
}

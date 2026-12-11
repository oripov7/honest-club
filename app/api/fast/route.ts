import { authed, fail, failT, json } from '@/lib/api';
import { ramazonOpen } from '@/lib/ramazon';
import { db } from '@/lib/db';
import { SEASON_YEAR, TEST_MODE } from '@/lib/config';
import { todayIn } from '@/lib/dates';

export const dynamic = 'force-dynamic';

const ALLOWED = new Set(['fasted', 'excused', 'missed', 'clear']);

export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;
  if (!(await ramazonOpen(user))) return failT(user, 'ramazonLocked', 403);

  const body = await req.json().catch(() => null);
  const status = typeof body?.status === 'string' ? body.status : '';
  if (!ALLOWED.has(status)) return fail('Noto\'g\'ri holat');

  const today = todayIn(user.tz);

  if (!TEST_MODE) {
    const { data: season } = await db()
      .from('seasons')
      .select('ramadan_start, ramadan_end')
      .eq('year', SEASON_YEAR)
      .maybeSingle();
    const start = season?.ramadan_start as string | undefined;
    const end = season?.ramadan_end as string | undefined;
    if (!start || !end || today < start || today > end) {
      return fail('Ramazon kunlari belgilanadi. Hozir Ramazon davri emas.');
    }
  }

  if (status === 'clear') {
    const { error } = await db().from('fasts').delete().eq('user_id', user.tg_id).eq('fast_date', today);
    if (error) return fail('Saqlashda xatolik', 500);
    return json({ ok: true, status: null });
  }

  const { error } = await db()
    .from('fasts')
    .upsert(
      { user_id: user.tg_id, fast_date: today, status, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,fast_date' },
    );
  if (error) return fail('Saqlashda xatolik', 500);
  return json({ ok: true, status });
}

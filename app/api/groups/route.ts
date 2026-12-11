import { authed, fail, failT, json } from '@/lib/api';
import { ramazonOpen } from '@/lib/ramazon';
import { db } from '@/lib/db';
import { MAX_GROUPS_PER_USER, SEASON_YEAR } from '@/lib/config';
import { GROUP_KINDS } from '@/lib/shared';

export const dynamic = 'force-dynamic';

/** Yangi guruh yaratish */
export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;
  if (!(await ramazonOpen(user))) return failT(user, 'ramazonLocked', 403);

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  const kind = typeof body?.kind === 'string' ? body.kind : 'friends';
  if (name.length < 2 || name.length > 60) return fail('Guruh nomi 2 dan 60 belgigacha bo\'lsin');
  if (!(GROUP_KINDS as readonly string[]).includes(kind)) return fail('Guruh turi noto\'g\'ri');

  const { count, error: cErr } = await db()
    .from('group_members')
    .select('group_id', { count: 'exact', head: true })
    .eq('user_id', user.tg_id);
  if (cErr) return fail('Xatolik', 500);
  if ((count ?? 0) >= MAX_GROUPS_PER_USER) return fail('Guruhlar soni chegaraga yetdi');

  const { data: group, error } = await db()
    .from('fast_groups')
    .insert({ name, kind, owner_id: user.tg_id, season_year: SEASON_YEAR })
    .select('id')
    .single();
  if (error || !group) return fail('Guruhni yaratib bo\'lmadi', 500);

  const { error: mErr } = await db()
    .from('group_members')
    .insert({ group_id: group.id, user_id: user.tg_id, role: 'owner' });
  if (mErr) {
    await db().from('fast_groups').delete().eq('id', group.id);
    return fail('Guruhni yaratib bo\'lmadi', 500);
  }
  return json({ id: group.id });
}

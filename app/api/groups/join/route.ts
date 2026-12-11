import { authed, fail, failT, json } from '@/lib/api';
import { ramazonOpen } from '@/lib/ramazon';
import { db } from '@/lib/db';
import { MAX_GROUPS_PER_USER, MAX_MEMBERS_PER_GROUP } from '@/lib/config';

export const dynamic = 'force-dynamic';

/** Taklif kodi bilan guruhga qo'shilish */
export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;
  if (!(await ramazonOpen(user))) return failT(user, 'ramazonLocked', 403);

  const body = await req.json().catch(() => null);
  const code = typeof body?.code === 'string' ? body.code.trim().toLowerCase() : '';
  if (!/^[a-f0-9]{6,32}$/.test(code)) return fail('Taklif havolasi noto\'g\'ri');

  const { data: group } = await db()
    .from('fast_groups')
    .select('id, name, is_archived')
    .eq('invite_code', code)
    .maybeSingle();
  if (!group || group.is_archived) return fail('Bunday guruh topilmadi', 404);

  const { data: existing } = await db()
    .from('group_members')
    .select('user_id')
    .eq('group_id', group.id)
    .eq('user_id', user.tg_id)
    .maybeSingle();
  if (existing) return json({ id: group.id, already: true });

  const { count: members } = await db()
    .from('group_members')
    .select('user_id', { count: 'exact', head: true })
    .eq('group_id', group.id);
  if ((members ?? 0) >= MAX_MEMBERS_PER_GROUP) return fail('Bu guruh to\'lgan');

  const { count: mine } = await db()
    .from('group_members')
    .select('group_id', { count: 'exact', head: true })
    .eq('user_id', user.tg_id);
  if ((mine ?? 0) >= MAX_GROUPS_PER_USER) return fail('Guruhlar soni chegaraga yetdi');

  const { error } = await db()
    .from('group_members')
    .upsert(
      { group_id: group.id, user_id: user.tg_id, role: 'member' },
      { onConflict: 'group_id,user_id', ignoreDuplicates: true },
    );
  if (error) return fail('Qo\'shilib bo\'lmadi', 500);
  return json({ id: group.id, already: false });
}

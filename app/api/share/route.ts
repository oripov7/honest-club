import { authed, fail, json } from '@/lib/api';
import { db } from '@/lib/db';
import { botUsername, tg } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Guruh taklifini "tayyor xabar" qilib saqlaydi. Mini-app shu xabarni
 * foydalanuvchi tanlagan chatga (guruh, kanal, do'st) yuboradi. Xabar tepasida
 * "via @bot" yozuvi, tagida esa bosiladigan "Guruhga qo'shilish" tugmasi bo'ladi.
 */
export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const body = await req.json().catch(() => null);
  const groupId = typeof body?.groupId === 'string' ? body.groupId : '';
  if (!UUID.test(groupId)) return fail('Guruh topilmadi', 404);

  const { data: mine } = await db()
    .from('group_members')
    .select('user_id')
    .eq('group_id', groupId)
    .eq('user_id', user.tg_id)
    .maybeSingle();
  if (!mine) return fail('Siz bu guruh a\'zosi emassiz', 403);

  const { data: group } = await db()
    .from('fast_groups')
    .select('name, invite_code')
    .eq('id', groupId)
    .maybeSingle();
  if (!group) return fail('Guruh topilmadi', 404);

  const bot = await botUsername();
  if (!bot) return fail('Bot manzili topilmadi', 500);

  const link = `https://t.me/${bot}?start=join_${group.invite_code}`;
  const r = await tg('savePreparedInlineMessage', {
    user_id: user.tg_id,
    result: {
      type: 'article',
      id: `join_${group.invite_code}`,
      title: group.name,
      description: 'Oakland Academy: guruhga taklif',
      input_message_content: {
        message_text:
          `«${group.name}» guruhiga qo'shiling.\n\n` +
          `Ro'zani birga belgilaymiz, seriyani birga saqlaymiz.`,
      },
      reply_markup: {
        inline_keyboard: [[{ text: 'Guruhga qo\'shilish', url: link }]],
      },
    },
    allow_user_chats: true,
    allow_bot_chats: false,
    allow_group_chats: true,
    allow_channel_chats: true,
  });

  if (!r?.ok || !r.result?.id) {
    return fail(r?.description ?? 'Taklifni tayyorlab bo\'lmadi', 502);
  }
  return json({ id: r.result.id as string, link });
}

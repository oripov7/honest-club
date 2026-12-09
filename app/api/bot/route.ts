import { db } from '@/lib/db';
import { appBaseUrl, tg } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

const WELCOME =
  'Honest Club\n\n' +
  'Do\'stlaringiz bilan birga bo\'ling: ro\'zani birga tuting, yaxshi amallarni ko\'paytiring.\n\n' +
  'Boshlash uchun pastdagi tugmani bosing.';

const HELP =
  'Honest Club: guruh tuzing, ro\'zani belgilang, seriyani birga saqlang.\n\n' +
  'Ilovani ochish uchun pastdagi tugma yoki menyudagi "Ochish" tugmasini bosing.';

export async function POST(req: Request) {
  // Faqat Telegramning o'zi yuborgan so'rovlarni qabul qilamiz
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return new Response('forbidden', { status: 401 });
  }

  try {
    const update = await req.json();

    // Foydalanuvchi botni bloklasa yoki qayta yoqsa
    const cm = update?.my_chat_member;
    if (cm?.chat?.type === 'private' && cm?.from?.id) {
      const status = cm.new_chat_member?.status;
      if (status === 'kicked' || status === 'member') {
        await db().from('users').update({ bot_started: status === 'member' }).eq('tg_id', cm.from.id);
      }
    }

    const msg = update?.message;
    if (msg?.chat?.type === 'private' && typeof msg.text === 'string' && msg.from?.id) {
      const chatId = msg.chat.id as number;
      const text = msg.text.trim();
      const base = appBaseUrl(req.url);

      if (text.startsWith('/start')) {
        const param = text.split(/\s+/)[1] ?? '';

        await db()
          .from('users')
          .upsert(
            {
              tg_id: msg.from.id,
              first_name: msg.from.first_name ?? null,
              username: msg.from.username ?? null,
              bot_started: true,
              last_seen_at: new Date().toISOString(),
            },
            { onConflict: 'tg_id' },
          );

        const join = /^join_([a-f0-9]{6,32})$/i.exec(param);
        if (join) {
          const code = join[1].toLowerCase();
          const { data: group } = await db()
            .from('fast_groups')
            .select('name, is_archived')
            .eq('invite_code', code)
            .maybeSingle();
          if (group && !group.is_archived) {
            await tg('sendMessage', {
              chat_id: chatId,
              text: `Siz «${group.name}» guruhiga taklif qilindingiz.\n\nQo'shilish uchun pastdagi tugmani bosing.`,
              reply_markup: {
                inline_keyboard: [[{ text: 'Guruhga qo\'shilish', web_app: { url: `${base}/?join=${code}` } }]],
              },
            });
            return new Response('ok');
          }
        }

        await tg('sendMessage', {
          chat_id: chatId,
          text: WELCOME,
          reply_markup: { inline_keyboard: [[{ text: 'Honest Club ni ochish', web_app: { url: base } }]] },
        });
      } else if (text.startsWith('/help')) {
        await tg('sendMessage', {
          chat_id: chatId,
          text: HELP,
          reply_markup: { inline_keyboard: [[{ text: 'Ochish', web_app: { url: base } }]] },
        });
      } else {
        await tg('sendMessage', {
          chat_id: chatId,
          text: 'Ilovani ochish uchun pastdagi tugmani bosing.',
          reply_markup: { inline_keyboard: [[{ text: 'Ochish', web_app: { url: base } }]] },
        });
      }
    }
  } catch (e) {
    // Xatoni yozib qo'yamiz, lekin Telegramga doim "ok" deymiz (qayta-qayta yubormasligi uchun)
    console.error('bot webhook error', e);
  }
  return new Response('ok');
}

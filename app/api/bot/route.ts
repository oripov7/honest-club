import { db } from '@/lib/db';
import { ensureUser } from '@/lib/api';
import { t } from '@/lib/i18n';
import { normLang } from '@/lib/quiz';
import { appBaseUrl, botUsername, tg } from '@/lib/telegram';
import { MINIAPP_SHORT_NAME } from '@/lib/config';
import { cleanName } from '@/lib/certificate';
import { welcomeSig } from '@/lib/welcome';
import { buildAppLink } from '@/lib/shared';

export const dynamic = 'force-dynamic';

const PAYLOAD = /^u:([0-9a-f-]{36}):(\d+)$/i;

export async function POST(req: Request) {
  // Faqat Telegramning o'zi yuborgan so'rovlarni qabul qilamiz
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return new Response('forbidden', { status: 401 });
  }

  try {
    const update = await req.json();

    // To'lovdan oldingi tekshiruv (Telegram Stars)
    const pcq = update?.pre_checkout_query;
    if (pcq) {
      const m = PAYLOAD.exec(pcq.invoice_payload ?? '');
      const ok = !!m && pcq.currency === 'XTR' && Number(m[2]) === pcq.from?.id;
      await tg('answerPreCheckoutQuery', {
        pre_checkout_query_id: pcq.id,
        ok,
        ...(ok ? {} : { error_message: 'Invalid payment' }),
      });
      return new Response('ok');
    }

    // Foydalanuvchi botni bloklasa yoki qayta yoqsa
    const cm = update?.my_chat_member;
    if (cm?.chat?.type === 'private' && cm?.from?.id) {
      const status = cm.new_chat_member?.status;
      if (status === 'kicked' || status === 'member') {
        await db().from('users').update({ bot_started: status === 'member' }).eq('tg_id', cm.from.id);
      }
    }

    const msg = update?.message;

    // To'lov muvaffaqiyatli o'tdi: bitta qayta urinish ruxsati beramiz
    if (msg?.successful_payment && msg.from?.id) {
      const sp = msg.successful_payment;
      const m = PAYLOAD.exec(sp.invoice_payload ?? '');
      if (m && Number(m[2]) === msg.from.id && sp.currency === 'XTR') {
        await ensureUser(msg.from);
        const { error } = await db()
          .from('quiz_unlocks')
          .upsert(
            { quiz_id: m[1], user_id: msg.from.id, charge_id: sp.telegram_payment_charge_id, stars: sp.total_amount },
            { onConflict: 'charge_id', ignoreDuplicates: true },
          );
        // Xato bo'lsa Telegram so'rovni qayta yuboradi, to'lov yo'qolmaydi
        if (error) return new Response('retry', { status: 500 });
      }
      return new Response('ok');
    }

    if (msg?.chat?.type === 'private' && typeof msg.text === 'string' && msg.from?.id) {
      const chatId = msg.chat.id as number;
      const text = msg.text.trim();
      const base = appBaseUrl(req.url);
      const user = await ensureUser(msg.from);
      const lang = user?.lang ?? normLang(msg.from.language_code);
      const openBtn = (url: string, label: string) => ({ inline_keyboard: [[{ text: label, web_app: { url } }]] });

      if (text === '/id' || text.startsWith('/id@')) {
        await tg('sendMessage', { chat_id: chatId, text: `Telegram ID: ${msg.from.id}` });
        return new Response('ok');
      }

      if (text === '/link' || text.startsWith('/link@')) {
        const me = await botUsername();
        await tg('sendMessage', {
          chat_id: chatId,
          text: `Havola: ${buildAppLink(me, MINIAPP_SHORT_NAME, 'quiz_TEST') ?? '—'}\nMINIAPP_SHORT_NAME: ${MINIAPP_SHORT_NAME ?? 'SOZLANMAGAN'}`,
        });
        return new Response('ok');
      }

      if (text.startsWith('/start')) {
        const param = text.split(/\s+/)[1] ?? '';
        await db().from('users').update({ bot_started: true }).eq('tg_id', msg.from.id);

        const quiz = /^quiz_([a-f0-9]{6,32})$/i.exec(param);
        if (quiz) {
          await tg('sendMessage', {
            chat_id: chatId,
            text: t(lang, 'botQuizInvite'),
            reply_markup: openBtn(`${base}/?quiz=${quiz[1].toLowerCase()}`, t(lang, 'playBtn')),
          });
          return new Response('ok');
        }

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
              text: t(lang, 'botJoinInvite', { name: group.name }),
              reply_markup: openBtn(`${base}/?join=${code}`, t(lang, 'botJoinBtn')),
            });
            return new Response('ok');
          }
        }

        await sendWelcomeLetter(chatId, msg.from, lang, base);
        await tg('sendMessage', {
          chat_id: chatId,
          text: t(lang, 'botWelcome'),
          reply_markup: openBtn(base, t(lang, 'botOpen')),
        });
      } else {
        await tg('sendMessage', {
          chat_id: chatId,
          text: t(lang, text.startsWith('/help') ? 'botHelp' : 'botWelcome'),
          reply_markup: openBtn(base, t(lang, 'botOpen')),
        });
      }
    }
  } catch (e) {
    // Xatoni yozib qo'yamiz, lekin Telegramga "ok" deymiz (qayta-qayta yubormasligi uchun)
    console.error('bot webhook error', e);
  }
  return new Response('ok');
}

/** Ismi yozilgan qabul xati rasmi + tabrik matni. Xato bo'lsa, oddiy salomlashuv davom etadi. */
async function sendWelcomeLetter(
  chatId: number,
  from: { id: number; first_name?: string; username?: string },
  lang: Parameters<typeof t>[0],
  base: string,
) {
  try {
    if (!base) return;
    const name = cleanName(from.first_name ?? from.username ?? '', 'Friend');
    await tg('sendPhoto', {
      chat_id: chatId,
      photo: `${base}/api/welcome/${from.id}.${welcomeSig(from.id)}.jpg`,
      caption: t(lang, 'welcomeCongrats', { name }),
    });
  } catch (e) {
    console.error('welcome letter error', e);
  }
}

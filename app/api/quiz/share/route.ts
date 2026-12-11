import { authed, displayName, fail, failT, json } from '@/lib/api';
import { db } from '@/lib/db';
import { MINIAPP_SHORT_NAME } from '@/lib/config';
import { percentOf } from '@/lib/quiz';
import { t } from '@/lib/i18n';
import { appBaseUrl, botUsername, tg } from '@/lib/telegram';
import { buildAppLink } from '@/lib/shared';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Chatga yuboriladigan "tayyor xabar"ni saqlaydi (tepasida "via @bot", tagida tugma).
 *  kind = 'invite': testga taklif (egasi yuboradi)
 *  kind = 'result': sertifikat rasmi (o'yinchi yuboradi)
 */
export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const body = await req.json().catch(() => null);
  const kind = body?.kind;
  const bot = await botUsername();
  if (!bot) return fail('Bot manzili topilmadi', 500);

  let result: Record<string, unknown>;

  if (kind === 'invite') {
    const { data: quiz } = await db()
      .from('quizzes')
      .select('code')
      .eq('owner_id', user.tg_id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!quiz) return failT(user, 'notFound', 404);
    const link = buildAppLink(bot, MINIAPP_SHORT_NAME, `quiz_${quiz.code}`)!;
    result = {
      type: 'article',
      id: `q_${quiz.code}`,
      title: t(user.lang, 'inviteTitle'),
      input_message_content: {
        message_text: t(user.lang, 'inviteText', { name: displayName(user) }),
      },
      reply_markup: { inline_keyboard: [[{ text: t(user.lang, 'playBtn'), url: link }]] },
    };
  } else if (kind === 'result') {
    const attemptId = typeof body?.attemptId === 'string' ? body.attemptId : '';
    if (!UUID.test(attemptId)) return failT(user, 'notFound', 404);
    const { data: att } = await db()
      .from('quiz_attempts')
      .select('id, score, total, guesser_id, quiz_id')
      .eq('id', attemptId)
      .maybeSingle();
    if (!att || att.guesser_id !== user.tg_id) return failT(user, 'notFound', 404);
    const { data: quiz } = await db().from('quizzes').select('owner_id').eq('id', att.quiz_id).maybeSingle();
    const { data: owner } = quiz
      ? await db().from('users').select('first_name, username').eq('tg_id', quiz.owner_id).maybeSingle()
      : { data: null };

    const photo = `${appBaseUrl(req.url)}/api/cert/${att.id}.jpg`;
    const link = buildAppLink(bot, MINIAPP_SHORT_NAME)!;
    result = {
      type: 'photo',
      id: `c_${att.id}`,
      photo_url: photo,
      thumbnail_url: photo,
      photo_width: 1080,
      photo_height: 1920,
      caption: t(user.lang, 'certCaption', {
        percent: percentOf(att.score, att.total),
        g: displayName(user),
        o: owner ? displayName(owner) : '—',
      }),
      reply_markup: { inline_keyboard: [[{ text: t(user.lang, 'tryToo'), url: link }]] },
    };
  } else {
    return fail('Noto\'g\'ri so\'rov');
  }

  const r = await tg('savePreparedInlineMessage', {
    user_id: user.tg_id,
    result,
    allow_user_chats: true,
    allow_bot_chats: false,
    allow_group_chats: true,
    allow_channel_chats: true,
  });
  if (!r?.ok || !r.result?.id) return fail(r?.description ?? 'Xabarni tayyorlab bo\'lmadi', 502);
  return json({ id: r.result.id as string });
}

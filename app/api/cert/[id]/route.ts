import { db } from '@/lib/db';
import { renderCertificate } from '@/lib/certificate';
import { percentOf, normLang } from '@/lib/quiz';
import { todayIn } from '@/lib/dates';
import { botUsername } from '@/lib/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Sertifikat rasmi (ochiq, lekin manzil taxmin qilib bo'lmaydigan UUID).
 * Telegram uni story/xabar uchun yuklab oladi, shuning uchun kirish talab qilinmaydi.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id: raw } = await ctx.params;
  const id = raw.replace(/\.jpe?g$/i, '');
  if (!UUID.test(id)) return new Response('not found', { status: 404 });

  const { data: att } = await db()
    .from('quiz_attempts')
    .select('score, total, lang, created_at, guesser_id, quiz_id')
    .eq('id', id)
    .maybeSingle();
  if (!att) return new Response('not found', { status: 404 });

  const { data: quiz } = await db().from('quizzes').select('owner_id').eq('id', att.quiz_id).maybeSingle();
  const ids = [att.guesser_id, quiz?.owner_id].filter((v): v is number => typeof v === 'number');
  const { data: people } = await db().from('users').select('tg_id, first_name, username').in('tg_id', ids);
  const nameOf = (uid?: number) => {
    const p = (people ?? []).find((x) => x.tg_id === uid);
    return p?.first_name?.trim() || (p?.username ? p.username : '');
  };

  const [y, m, d] = todayIn('Asia/Tashkent', new Date(att.created_at)).split('-');

  const jpg = await renderCertificate({
    guesser: nameOf(att.guesser_id),
    owner: nameOf(quiz?.owner_id),
    score: att.score,
    total: att.total,
    percent: percentOf(att.score, att.total),
    lang: normLang(att.lang),
    date: `${d}.${m}.${y}`,
    bot: await botUsername(),
  });

  return new Response(new Uint8Array(jpg), {
    headers: {
      'content-type': 'image/jpeg',
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
}

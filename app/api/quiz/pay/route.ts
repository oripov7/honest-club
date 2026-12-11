import { authed, fail, failT, json } from '@/lib/api';
import { db } from '@/lib/db';
import { STARS_PRICE } from '@/lib/config';
import { t } from '@/lib/i18n';
import { tg } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

/** Qayta urinish uchun Telegram Stars to'lov havolasini yaratadi */
export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const body = await req.json().catch(() => null);
  const code = typeof body?.code === 'string' ? body.code.toLowerCase() : '';
  if (!/^[a-f0-9]{6,32}$/.test(code)) return failT(user, 'notFound', 404);

  const { data: quiz } = await db().from('quizzes').select('id, owner_id').eq('code', code).maybeSingle();
  if (!quiz) return failT(user, 'notFound', 404);
  if (quiz.owner_id === user.tg_id) return failT(user, 'errOwn');

  // allaqachon to'langan, sarflanmagan ruxsat bormi?
  const { count } = await db()
    .from('quiz_unlocks')
    .select('id', { count: 'exact', head: true })
    .eq('quiz_id', quiz.id)
    .eq('user_id', user.tg_id)
    .eq('used', false);
  if ((count ?? 0) > 0) return json({ unlocked: true });

  const r = await tg('createInvoiceLink', {
    title: t(user.lang, 'invTitle'),
    description: t(user.lang, 'invDesc'),
    payload: `u:${quiz.id}:${user.tg_id}`,
    currency: 'XTR',
    prices: [{ label: t(user.lang, 'invLabel'), amount: STARS_PRICE }],
  });
  if (!r?.ok || typeof r.result !== 'string') return fail(r?.description ?? 'To\'lov havolasini yaratib bo\'lmadi', 502);
  return json({ link: r.result });
}

import { authed, failT, fail, json } from '@/lib/api';
import { db } from '@/lib/db';
import { MAX_QUIZZES_PER_USER } from '@/lib/config';
import { validPicks } from '@/lib/quiz';

export const dynamic = 'force-dynamic';

/** Yangi test yaratish: egasi har bir savolga o'z javobini tanlaydi */
export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const body = await req.json().catch(() => null);
  if (!validPicks(body?.answers)) return failT(user, 'errAnswers');

  const { count } = await db()
    .from('quizzes')
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', user.tg_id);
  if ((count ?? 0) >= MAX_QUIZZES_PER_USER) return failT(user, 'errLimit');

  const { data, error } = await db()
    .from('quizzes')
    .insert({ owner_id: user.tg_id, answers: body.answers, lang: user.lang })
    .select('id, code')
    .single();
  if (error || !data) return fail('Saqlashda xatolik', 500);
  return json({ id: data.id, code: data.code });
}

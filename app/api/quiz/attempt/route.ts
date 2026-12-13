import { authed, displayName, fail, failT, json } from '@/lib/api';
import { db } from '@/lib/db';
import { normLang, percentOf, QUESTIONS, scoreOf, TOTAL, validPicks } from '@/lib/quiz';
import { t } from '@/lib/i18n';
import { tg } from '@/lib/telegram';
import type { AttemptResult } from '@/lib/shared';

export const dynamic = 'force-dynamic';

/**
 * Do'st javoblarini yuboradi. Birinchi urinish bepul. Keyingisi uchun to'langan
 * (Stars) ruxsat kerak: u shu yerda sarflanadi.
 */
export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const body = await req.json().catch(() => null);
  const code = typeof body?.code === 'string' ? body.code.toLowerCase() : '';
  if (!/^[a-f0-9]{6,32}$/.test(code)) return failT(user, 'notFound', 404);
  if (!validPicks(body?.guesses)) return failT(user, 'errAnswers');
  const guesses: number[] = body.guesses;

  const { data: quiz } = await db().from('quizzes').select('id, owner_id, answers').eq('code', code).maybeSingle();
  if (!quiz) return failT(user, 'notFound', 404);
  if (quiz.owner_id === user.tg_id) return failT(user, 'errOwn');

  const { count } = await db()
    .from('quiz_attempts')
    .select('id', { count: 'exact', head: true })
    .eq('quiz_id', quiz.id)
    .eq('guesser_id', user.tg_id);
  const done = count ?? 0;

  // Birinchisidan keyingi urinish: to'langan ruxsatni sarflaymiz
  let spentUnlock: string | null = null;
  if (done >= 1) {
    const { data: free } = await db()
      .from('quiz_unlocks')
      .select('id')
      .eq('quiz_id', quiz.id)
      .eq('user_id', user.tg_id)
      .eq('used', false)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();
    if (!free) return failT(user, 'errPay', 402);
    const { data: took } = await db()
      .from('quiz_unlocks')
      .update({ used: true })
      .eq('id', free.id)
      .eq('used', false)
      .select('id');
    if (!took || took.length === 0) return failT(user, 'errBusy', 409);
    spentUnlock = free.id;
  }

  const score = scoreOf(quiz.answers as number[], guesses);
  const { data: row, error } = await db()
    .from('quiz_attempts')
    .insert({
      quiz_id: quiz.id,
      guesser_id: user.tg_id,
      attempt_no: done + 1,
      guesses,
      score,
      total: TOTAL,
      lang: user.lang,
    })
    .select('id')
    .single();

  if (error || !row) {
    if (spentUnlock) await db().from('quiz_unlocks').update({ used: false }).eq('id', spentUnlock);
    const dup = error?.code === '23505';
    return dup ? failT(user, 'errBusy', 409) : fail('Saqlashda xatolik', 500);
  }

  const percent = percentOf(score, TOTAL);

  // Egasiga xabar (faqat birinchi urinishda; bot yozishga ruxsat berilmagan bo'lsa jim o'tamiz)
  if (done === 0) {
    try {
      const { data: owner } = await db().from('users').select('lang').eq('tg_id', quiz.owner_id).maybeSingle();
      const ol = normLang(owner?.lang);
      const mine = quiz.answers as number[];
      const lines = QUESTIONS.map((qq, i) => {
        const g = qq.options[guesses[i]]?.[ol] ?? '?';
        if (guesses[i] === mine[i]) return `${i + 1}. ${qq.q[ol]}\n   ✅ ${g}`;
        return `${i + 1}. ${qq.q[ol]}\n   ❌ ${g} ➜ ${qq.options[mine[i]]?.[ol] ?? '?'}`;
      });
      await tg('sendMessage', {
        chat_id: quiz.owner_id,
        text: `${t(ol, 'notifyOwner', { name: displayName(user), percent })}\n\n${lines.join('\n')}`,
      });
    } catch {
      // e'tibor bermaymiz
    }
  }

  const result: AttemptResult = { id: row.id, score, total: TOTAL, percent };
  return json(result);
}

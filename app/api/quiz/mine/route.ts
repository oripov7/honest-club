import { authed, displayName, fail, json } from '@/lib/api';
import { db } from '@/lib/db';
import { percentOf } from '@/lib/quiz';
import type { QuizAttemptRow, QuizMineData } from '@/lib/shared';

export const dynamic = 'force-dynamic';

/** Mening oxirgi testim va uni yechganlar (har bir do'stning eng yaxshi natijasi) */
export async function GET(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const { data: quiz } = await db()
    .from('quizzes')
    .select('id, code')
    .eq('owner_id', user.tg_id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!quiz) return json({ quiz: null });

  const { data: rows, error } = await db()
    .from('quiz_attempts')
    .select('id, guesser_id, score, total, attempt_no, created_at')
    .eq('quiz_id', quiz.id)
    .order('created_at', { ascending: true })
    .limit(2000);
  if (error) return fail('Xatolik', 500);

  const best = new Map<number, { id: string; score: number; total: number; at: string; n: number }>();
  for (const r of rows ?? []) {
    const cur = best.get(r.guesser_id);
    if (!cur) {
      best.set(r.guesser_id, { id: r.id, score: r.score, total: r.total, at: r.created_at, n: 1 });
    } else {
      cur.n++;
      if (r.score > cur.score) Object.assign(cur, { id: r.id, score: r.score, total: r.total, at: r.created_at });
    }
  }

  const ids = [...best.keys()];
  const names = new Map<number, string>();
  if (ids.length > 0) {
    const { data: people } = await db().from('users').select('tg_id, first_name, username').in('tg_id', ids);
    for (const p of people ?? []) names.set(p.tg_id, displayName(p));
  }

  const attempts: QuizAttemptRow[] = ids
    .map((gid) => {
      const b = best.get(gid)!;
      return {
        id: b.id,
        name: names.get(gid) ?? 'Foydalanuvchi',
        score: b.score,
        total: b.total,
        percent: percentOf(b.score, b.total),
        attempts: b.n,
        at: b.at,
      };
    })
    .sort((x, y) => y.score - x.score || (x.at < y.at ? -1 : 1))
    .slice(0, 100);

  const data: QuizMineData = { id: quiz.id, code: quiz.code, attempts };
  return json({ quiz: data });
}

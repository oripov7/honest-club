import { authed, displayName, failT, json } from '@/lib/api';
import { db } from '@/lib/db';
import { percentOf } from '@/lib/quiz';
import type { PlayInfo } from '@/lib/shared';

export const dynamic = 'force-dynamic';

/** Do'st testni ochganda: kim yaratgan, men o'ynaganmanmi, boshlay olamanmi */
export async function GET(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const code = (new URL(req.url).searchParams.get('code') ?? '').toLowerCase();
  if (!/^[a-f0-9]{6,32}$/.test(code)) return failT(user, 'notFound', 404);

  const { data: quiz } = await db().from('quizzes').select('id, owner_id').eq('code', code).maybeSingle();
  if (!quiz) return failT(user, 'notFound', 404);

  const { data: owner } = await db()
    .from('users')
    .select('first_name, username')
    .eq('tg_id', quiz.owner_id)
    .maybeSingle();
  const isOwner = quiz.owner_id === user.tg_id;

  const [{ data: tries }, { count: unlocks }] = await Promise.all([
    db()
      .from('quiz_attempts')
      .select('id, score, total, attempt_no')
      .eq('quiz_id', quiz.id)
      .eq('guesser_id', user.tg_id)
      .order('attempt_no', { ascending: false }),
    db()
      .from('quiz_unlocks')
      .select('id', { count: 'exact', head: true })
      .eq('quiz_id', quiz.id)
      .eq('user_id', user.tg_id)
      .eq('used', false),
  ]);

  const attempts = tries?.length ?? 0;
  const last = tries?.[0] ?? null;
  const info: PlayInfo = {
    code,
    ownerName: owner ? displayName(owner) : '—',
    isOwner,
    attempts,
    canStart: !isOwner && (attempts === 0 || (unlocks ?? 0) > 0),
    last: last
      ? { id: last.id, score: last.score, total: last.total, percent: percentOf(last.score, last.total) }
      : null,
  };
  return json(info);
}

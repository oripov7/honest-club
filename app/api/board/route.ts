import { authed, fail, json } from '@/lib/api';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

type Row = { code: string; n: number | string };

export async function GET(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const [c, r, mine] = await Promise.all([
    db().rpc('board_countries'),
    db().rpc('board_regions'),
    db().from('users').select('country, region_code').eq('tg_id', user.tg_id).maybeSingle(),
  ]);
  if (c.error || r.error || mine.error) return fail('Reytingni o\'qishda xatolik', 500);

  const num = (x: Row) => ({ code: x.code, n: Number(x.n) });
  return json({
    countries: ((c.data ?? []) as Row[]).map(num),
    regions: ((r.data ?? []) as Row[]).map(num),
    myCountry: (mine.data?.country as string | null) ?? null,
    myRegion: (mine.data?.region_code as string | null) ?? null,
  });
}

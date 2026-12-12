import { authed, fail, json } from '@/lib/api';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

type Row = { code: string; n: number | string };

export async function GET(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const [c, r, f, mine] = await Promise.all([
    db().rpc('board_countries'),
    db().rpc('board_regions'),
    db().rpc('board_friends'),
    db().from('users').select('country, region_code').eq('tg_id', user.tg_id).maybeSingle(),
  ]);
  // board_friends hali yaratilmagan bo'lsa ham qolgan reyting ishlayveradi
  if (c.error || r.error || mine.error) return fail('Reytingni o\'qishda xatolik', 500);

  const num = (x: Row) => ({ code: x.code, n: Number(x.n) });
  return json({
    countries: ((c.data ?? []) as Row[]).map(num),
    regions: ((r.data ?? []) as Row[]).map(num),
    friends: ((f.data ?? []) as { tg_id: number | string; name: string | null; country: string | null; n: number | string }[]).map((x) => ({
      key: String(x.tg_id),
      name: (x.name ?? '—').slice(0, 24),
      country: x.country,
      n: Number(x.n),
      mine: Number(x.tg_id) === Number(user.tg_id),
    })),
    myCountry: (mine.data?.country as string | null) ?? null,
    myRegion: (mine.data?.region_code as string | null) ?? null,
  });
}

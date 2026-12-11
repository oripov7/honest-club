import { authed, fail, json } from '@/lib/api';
import { db } from '@/lib/db';
import { PRIVACY_VALUES } from '@/lib/shared';
import { LANGS } from '@/lib/quiz';
import { REGION_CODES } from '@/lib/regions';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const a = await authed(req);
  if (a instanceof Response) return a;
  const { user } = a;

  const body = await req.json().catch(() => null);
  const patch: Record<string, unknown> = {};

  if (body?.privacy !== undefined) {
    if (!(PRIVACY_VALUES as readonly string[]).includes(body.privacy)) return fail('Maxfiylik qiymati noto\'g\'ri');
    patch.privacy = body.privacy;
  }
  if (body?.remindersOn !== undefined) {
    if (typeof body.remindersOn !== 'boolean') return fail('Eslatma qiymati noto\'g\'ri');
    patch.reminders_on = body.remindersOn;
  }
  if (body?.lang !== undefined) {
    if (!(LANGS as readonly string[]).includes(body.lang)) return fail('Til noto\'g\'ri');
    patch.lang = body.lang;
  }
  if (body?.region !== undefined) {
    if (body.region !== null && !REGION_CODES.includes(body.region)) return fail('Viloyat noto\'g\'ri');
    patch.region_code = body.region;
  }
  if (body?.country !== undefined) {
    if (body.country !== null && !(typeof body.country === 'string' && /^[A-Z]{2}$/.test(body.country)))
      return fail('Davlat noto\'g\'ri');
    patch.country = body.country;
  }
  if (Object.keys(patch).length === 0) return fail('O\'zgartirish yo\'q');

  const { error } = await db().from('users').update(patch).eq('tg_id', user.tg_id);
  if (error) return fail('Saqlashda xatolik', 500);
  return json({ ok: true });
}

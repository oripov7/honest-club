import { db } from '@/lib/db';
import { renderWelcome, welcomeSig } from '@/lib/welcome';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** /api/welcome/<tg_id>.<imzo>.jpg: foydalanuvchi ismi yozilgan qabul xati (Telegram yuklab oladi) */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id: raw } = await ctx.params;
  const m = /^(\d{1,15})\.([0-9a-f]{16})(?:\.jpe?g)?$/i.exec(raw);
  if (!m) return new Response('not found', { status: 404 });
  const tgId = Number(m[1]);
  if (m[2].toLowerCase() !== welcomeSig(tgId)) return new Response('not found', { status: 404 });

  const { data: u } = await db().from('users').select('first_name, username').eq('tg_id', tgId).maybeSingle();
  if (!u) return new Response('not found', { status: 404 });

  const jpg = await renderWelcome(u.first_name?.trim() || u.username || '');
  return new Response(new Uint8Array(jpg), {
    headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=3600' },
  });
}

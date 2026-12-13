import { appBaseUrl, tg } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

/**
 * Bir marta ochiladi: botni ilovaga ulaydi (webhook), menyudagi "Ochish" tugmasini
 * va buyruqlarni o'rnatadi. Manzil: /api/setup?key=<TELEGRAM_WEBHOOK_SECRET>
 */
export async function GET(req: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const key = new URL(req.url).searchParams.get('key');
  if (!secret || key !== secret) return new Response('forbidden', { status: 401 });

  const base = appBaseUrl(req.url);
  if (!base.startsWith('https://')) {
    return Response.json({ ok: false, error: 'APP_URL https:// bilan boshlanishi kerak', base }, { status: 400 });
  }

  const webhook = await tg('setWebhook', {
    url: `${base}/api/bot`,
    secret_token: secret,
    allowed_updates: ['message', 'my_chat_member', 'pre_checkout_query'],
    drop_pending_updates: true,
  });
  const menu = await tg('setChatMenuButton', {
    menu_button: { type: 'web_app', text: 'Oakland Academy', web_app: { url: base } },
  });
  const commands = await tg('setMyCommands', {
    commands: [
      { command: 'start', description: 'Boshlash' },
      { command: 'help', description: 'Yordam' },
    ],
  });

  return Response.json({
    ok: !!(webhook?.ok && menu?.ok && commands?.ok),
    appUrl: base,
    webhook: webhook?.description ?? webhook?.ok,
    menuButton: menu?.description ?? menu?.ok,
    commands: commands?.description ?? commands?.ok,
  });
}

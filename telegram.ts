/** Telegram Bot API bilan oddiy aloqa. */
export async function tg(method: string, body: Record<string, unknown>): Promise<any> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN kiritilmagan');
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

let cachedUsername: string | null = null;

/** Botning username'i (taklif havolasi uchun kerak). */
export async function botUsername(): Promise<string | null> {
  if (process.env.BOT_USERNAME) return process.env.BOT_USERNAME.replace(/^@/, '');
  if (cachedUsername) return cachedUsername;
  try {
    const r = await tg('getMe', {});
    if (r?.ok && r.result?.username) {
      cachedUsername = r.result.username as string;
      return cachedUsername;
    }
  } catch {
    // e'tibor bermaymiz, havola keyingi safar urinadi
  }
  return null;
}

/** Mini-app manzili. */
export function appBaseUrl(requestUrl?: string): string {
  const env = process.env.APP_URL?.replace(/\/+$/, '');
  if (env) return env;
  if (requestUrl) return new URL(requestUrl).origin;
  return '';
}

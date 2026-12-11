// Mini-app (brauzer) tomonidagi umumiy yordamchilar.

declare global {
  interface Window {
    Telegram?: { WebApp?: any };
  }
}

export type View =
  | { name: 'home' }
  | { name: 'ramazon' }
  | { name: 'create' }
  | { name: 'settings' }
  | { name: 'group'; id: string }
  | { name: 'quizCreate' }
  | { name: 'quizMine'; fresh?: boolean }
  | { name: 'play'; code: string }
  | { name: 'board' };

export function tgApp(): any {
  return typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const initData: string = tgApp()?.initData ?? '';
  const res = await fetch(path, {
    ...init,
    cache: 'no-store',
    headers: { 'content-type': 'application/json', 'x-tg-init-data': initData },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || 'Xatolik yuz berdi');
  return data as T;
}

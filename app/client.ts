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
  | { name: 'board' }
  | { name: 'more' }
  | { name: 'prefs' };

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

export type ThemeMode = 'auto' | 'light' | 'dark';

export function getThemeMode(): ThemeMode {
  try {
    const v = localStorage.getItem('hc_theme');
    if (v === 'light' || v === 'dark') return v;
  } catch {
    // brauzer xotirasi yopiq bo'lishi mumkin
  }
  return 'auto';
}

export function applyTheme(mode: ThemeMode): 'light' | 'dark' {
  let th: 'light' | 'dark' = 'light';
  if (mode !== 'auto') th = mode;
  else {
    const cs = tgApp()?.colorScheme;
    if (cs === 'dark' || cs === 'light') th = cs;
    else if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) th = 'dark';
  }
  document.documentElement.dataset.theme = th;
  const c = th === 'dark' ? '#0B172B' : '#F3EFE5';
  try {
    tgApp()?.setHeaderColor?.(c);
    tgApp()?.setBackgroundColor?.(c);
  } catch {
    // eski Telegram versiyalarida bo'lmasligi mumkin
  }
  return th;
}

export function setThemeMode(mode: ThemeMode) {
  try {
    if (mode === 'auto') localStorage.removeItem('hc_theme');
    else localStorage.setItem('hc_theme', mode);
  } catch {
    // e'tibor bermaymiz
  }
  applyTheme(mode);
}

'use client';

import type { View } from './client';
import { t } from '@/lib/i18n';
import type { Lang } from '@/lib/quiz';

const ic = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

const ICONS: Record<string, React.ReactNode> = {
  quiz: (
    <svg {...ic}>
      <rect x="3.5" y="6" width="17" height="12.5" rx="2" />
      <path d="M3.5 8 L12 14 L20.5 8" />
    </svg>
  ),
  board: (
    <svg {...ic}>
      <path d="M4 20V9h3.5V6l2 -2 2 2v3H15V6l2 -2 2 2v14Z" />
      <path d="M10 20v-4a2 2 0 0 1 4 0v4" />
    </svg>
  ),
  more: (
    <svg {...ic}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
    </svg>
  ),
  prefs: (
    <svg {...ic}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" />
    </svg>
  ),
};

type TabKey = 'quiz' | 'board' | 'more' | 'prefs';

/** Pastki menyu qaysi ekranlarda ko'rinadi va qaysi tugma faol bo'ladi */
export function tabFor(view: View): TabKey | null {
  switch (view.name) {
    case 'home':
    case 'quizMine':
      return 'quiz';
    case 'board':
      return 'board';
    case 'more':
    case 'ramazon':
      return 'more';
    case 'prefs':
    case 'settings':
      return 'prefs';
    default:
      return null; // test yechish, yaratish va guruh ekranlarida menyu yashirin
  }
}

export function TabBar({ view, go, lang }: { view: View; go: (v: View) => void; lang: Lang }) {
  const active = tabFor(view);
  if (!active) return null;
  const items: { key: TabKey; label: string; to: View }[] = [
    { key: 'quiz', label: t(lang, 'tabQuiz'), to: { name: 'home' } },
    { key: 'board', label: t(lang, 'tabBoard'), to: { name: 'board' } },
    { key: 'more', label: t(lang, 'tabMore'), to: { name: 'more' } },
    { key: 'prefs', label: t(lang, 'tabSettings'), to: { name: 'prefs' } },
  ];
  return (
    <nav className="tabbar" aria-label="Menu">
      {items.map((it) => (
        <button
          key={it.key}
          className={'tab-item' + (active === it.key ? ' on' : '')}
          aria-current={active === it.key ? 'page' : undefined}
          onClick={() => {
            try {
              window.Telegram?.WebApp?.HapticFeedback?.selectionChanged();
            } catch {
              // ahamiyatsiz
            }
            go(it.to);
          }}
        >
          {ICONS[it.key]}
          <span>{it.label}</span>
        </button>
      ))}
    </nav>
  );
}

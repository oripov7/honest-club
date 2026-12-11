// Server va mini-app ikkalasi ishlatadigan umumiy ma'lumotlar (maxfiy narsa yo'q).

import type { Lang } from './quiz';

export const GROUP_KINDS =['class', 'course', 'work', 'family', 'friends', 'other'] as const;
export type GroupKind = (typeof GROUP_KINDS)[number];

export const KIND_LABELS: Record<GroupKind, string> = {
  class: 'Sinfdoshlar',
  course: 'Kursdoshlar',
  work: 'Jamoa',
  family: 'Oila',
  friends: 'Do\'stlar',
  other: 'Boshqa',
};

export const PRIVACY_VALUES = ['private', 'summary', 'full'] as const;
export type Privacy = (typeof PRIVACY_VALUES)[number];

export const PRIVACY_LABELS: Record<Privacy, { title: string; text: string }> = {
  private: {
    title: 'Yashirin',
    text: 'Guruhda ismingiz va sonlaringiz ko\'rinmaydi. Siz guruh seriyasiga baribir hissa qo\'shasiz.',
  },
  summary: {
    title: 'Faqat umumiy son',
    text: 'Guruh ismingiz va nechta kun tutganingizni ko\'radi. Kunlar tafsiloti ko\'rinmaydi.',
  },
  full: {
    title: 'Ochiq',
    text: 'Guruh ismingiz, kunlar soni va seriyangizni ko\'radi.',
  },
};

// Belgilash tugmasidan keyin ko'rsatiladigan eslatmalar.
// Matnlarni ishga tushirishdan oldin ishonchli tarjima yoki imom bilan solishtiring.
export const HONESTY_NOTES = [
  {
    text: 'Ey iymon keltirganlar! Allohdan qo\'rqinglar va rostgo\'ylar bilan birga bo\'linglar.',
    source: 'Tavba surasi, 119-oyat',
  },
  {
    text: 'Kim yolg\'on gapirish va unga amal qilishni tark etmasa, Allohning uning ovqat va ichimligini tark etishiga hojati yo\'q.',
    source: 'Imom Buxoriy rivoyati',
  },
  {
    text: 'Rostgo\'ylik yaxshilikka yetaklaydi, yaxshilik esa jannatga yetaklaydi.',
    source: 'Buxoriy va Muslim rivoyati',
  },
] as const;

export type SeasonInfo = {
  start: string | null;
  end: string | null;
  inSeason: boolean;
  dayNumber: number | null;
  daysUntil: number | null;
};

export type GroupSummary = {
  id: string;
  name: string;
  kind: GroupKind;
  role: 'owner' | 'member';
  members: number;
};

export type MeResponse = {
  me: { id: number; name: string; privacy: Privacy; remindersOn: boolean; lang: Lang; isOwner: boolean; ramazonOpen: boolean; country: string | null; region: string | null };
  today: string;
  todayStatus: 'fasted' | 'missed' | 'excused' | null;
  season: SeasonInfo;
  testMode: boolean;
  botUsername: string | null;
  appShortName: string | null;
  price: { stars: number; sum: string };
  quiz: { code: string; attempts: number } | null;
  groups: GroupSummary[];
};

/** Taklif/ulashish havolasi: BotFather'da /newapp qilingan bo'lsa bir bosishda ochiladi. */
export function buildAppLink(bot: string | null, short: string | null, param?: string): string | null {
  if (!bot) return null;
  if (short) return `https://t.me/${bot}/${short}${param ? `?startapp=${param}` : ''}`;
  return `https://t.me/${bot}${param ? `?start=${param}` : ''}`;
}

export type QuizAttemptRow = {
  id: string;
  name: string;
  score: number;
  total: number;
  percent: number;
  attempts: number;
  at: string;
};
export type QuizMineData = { id: string; code: string; attempts: QuizAttemptRow[] };

export type PlayInfo = {
  code: string;
  ownerName: string;
  isOwner: boolean;
  attempts: number;
  canStart: boolean;
  last: { id: string; score: number; total: number; percent: number } | null;
};

export type AttemptResult = { id: string; score: number; total: number; percent: number };

export type GroupMember = {
  id: number;
  name: string;
  isMe: boolean;
  role: 'owner' | 'member';
  hidden: boolean;
  fasted: number | null;
  streak: number | null;
  doneToday: boolean | null;
};

export type GroupResponse = {
  group: { id: string; name: string; kind: GroupKind; inviteCode: string; members: number };
  streak: number;
  doneTodayCount: number;
  threshold: number;
  members: GroupMember[];
};

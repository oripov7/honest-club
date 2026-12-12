// Faqat server tomonida ishlatiladi.

export const SEASON_YEAR = 2027;

// 1 bo'lsa: Ramazon boshlanmagan bo'lsa ham bugungi kunni belgilash mumkin (sinov uchun).
export const TEST_MODE = process.env.TEST_MODE === '1';

// Guruh seriyasi: kunda a'zolarning kamida shuncha qismi belgilagan bo'lishi kerak.
export const STREAK_THRESHOLD = 0.7;

export const MAX_GROUPS_PER_USER = 20;
export const MAX_MEMBERS_PER_GROUP = 200;

// Seriya va statistika uchun necha kun orqaga qaraymiz.
export const LOOKBACK_DAYS = 120;

// Pullik qayta urinish: Telegram Stars (XTR). 25 Stars taxminan 5 000 so'm.
export const STARS_PRICE = Number(process.env.STARS_PRICE) > 0 ? Math.floor(Number(process.env.STARS_PRICE)) : 25;
export const RETRY_SUM_LABEL = '5 000';

export const MAX_QUIZZES_PER_USER = 30;

/** t.me/<bot>/<short> yoki t.me/<bot>?start=... ko'rinishidagi havolalar uchun (BotFather /newapp dan keyin) */
export const MINIAPP_SHORT_NAME = (process.env.MINIAPP_SHORT_NAME ?? '').replace(/^\/+|\/+$/g, '') || null;

/** Ilova egasi(lari) Telegram ID si: Ramazon bo'limiga muddatidan oldin kira oladi. Vercel'da OWNER_TG_IDS (vergul bilan). */
export const OWNER_IDS: number[] = (process.env.OWNER_TG_IDS ?? '')
  .split(',')
  .map((x) => Number(x.trim()))
  .filter((n) => Number.isFinite(n) && n > 0);

/** Qabul xati rasmida ko'rinadigan nom */
export const BRAND = 'HL School';

/**
 * Ixtiyoriy: o'z qabul xati rasmingiz. Faylni `assets/welcome-letter.jpg` nomi bilan qo'ying.
 * Fayl bo'lsa, xat shu rasm ustiga ism yozib yuboriladi; bo'lmasa, tayyor xat chiziladi.
 * x, y: ism markazining rasmdagi o'rni (0 dan 1 gacha: x chapdan o'ngga, y tepadan pastga).
 * w: ism uchun ajratilgan kenglik (rasm kengligining ulushi), size: eng katta shrift (rasm kengligi ulushi).
 */
export const WELCOME_NAME = { x: 0.5, y: 0.4, w: 0.6, size: 0.075, color: '#0B172B' };

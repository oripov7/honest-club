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

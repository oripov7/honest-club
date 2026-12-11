import type { Lang } from './quiz';

// O'zbekiston viloyatlari (14 ta). Kod bazada saqlanadi, nomi tilga qarab ko'rsatiladi.
export const REGIONS: { code: string; name: Pick<Record<Lang, string>, 'uz' | 'ru' | 'en'> }[] = [
  { code: 'tashkent_city', name: { uz: 'Toshkent shahri', ru: 'город Ташкент', en: 'Tashkent city' } },
  { code: 'tashkent', name: { uz: 'Toshkent viloyati', ru: 'Ташкентская область', en: 'Tashkent region' } },
  { code: 'andijan', name: { uz: 'Andijon', ru: 'Андижан', en: 'Andijan' } },
  { code: 'bukhara', name: { uz: 'Buxoro', ru: 'Бухара', en: 'Bukhara' } },
  { code: 'fergana', name: { uz: 'Farg’ona', ru: 'Фергана', en: 'Fergana' } },
  { code: 'jizzakh', name: { uz: 'Jizzax', ru: 'Джизак', en: 'Jizzakh' } },
  { code: 'khorezm', name: { uz: 'Xorazm', ru: 'Хорезм', en: 'Khorezm' } },
  { code: 'namangan', name: { uz: 'Namangan', ru: 'Наманган', en: 'Namangan' } },
  { code: 'navoi', name: { uz: 'Navoiy', ru: 'Навои', en: 'Navoi' } },
  { code: 'kashkadarya', name: { uz: 'Qashqadaryo', ru: 'Кашкадарья', en: 'Kashkadarya' } },
  { code: 'karakalpakstan', name: { uz: 'Qoraqalpog’iston', ru: 'Каракалпакстан', en: 'Karakalpakstan' } },
  { code: 'samarkand', name: { uz: 'Samarqand', ru: 'Самарканд', en: 'Samarkand' } },
  { code: 'sirdarya', name: { uz: 'Sirdaryo', ru: 'Сырдарья', en: 'Sirdarya' } },
  { code: 'surkhandarya', name: { uz: 'Surxondaryo', ru: 'Сурхандарья', en: 'Surkhandarya' } },
];

export const REGION_CODES: string[] = REGIONS.map((r) => r.code);

export function regionName(r: { name: { uz: string; ru: string; en: string } }, lang: Lang): string {
  if (lang === 'uz') return r.name.uz;
  if (lang === 'ru' || lang === 'kk') return r.name.ru;
  return r.name.en;
}

// Test o'yini: savollar va hisoblash. Server ham, mini-app ham ishlatadi.

import { EXTRA, EXTRA_LANGS, type ExtraLang } from './langs';

export type Lang = 'uz' | 'ru' | 'en' | ExtraLang;
export const LANGS: Lang[] = ['uz', 'ru', 'en', 'tr', 'ar', 'id', 'es', 'pt', 'kk', 'fa'];
export const LANG_LABELS: Record<Lang, string> = {
  uz: 'O\'zbekcha',
  ru: 'Русский',
  en: 'English',
  tr: 'Türkçe',
  ar: 'العربية',
  id: 'Bahasa Indonesia',
  es: 'Español',
  pt: 'Português',
  kk: 'Қазақша',
  fa: 'فارسی',
};
export const RTL_LANGS: Lang[] = ['ar', 'fa'];
export const isRtl = (l: Lang): boolean => RTL_LANGS.includes(l);

/** Telegram til kodidan bizning tilni aniqlaydi. Til noma'lum bo'lsa o'zbekcha. */
export function normLang(code?: string | null): Lang {
  if (!code) return 'uz';
  const c = code.toLowerCase().slice(0, 2);
  if (c === 'uz') return 'uz';
  if (c === 'ru') return 'ru';
  if (c === 'in') return 'id';
  if ((EXTRA_LANGS as readonly string[]).includes(c)) return c as Lang;
  return 'en';
}

type L = Record<Lang, string>;
const o = (uz: string, ru: string, en: string): L => ({ uz, ru, en }) as L;
const same = (s: string): L => ({ uz: s, ru: s, en: s }) as L;

export type Question = { id: string; q: L; options: L[] };

// Tartib va variantlar tartibini o'zgartirmang: javoblar raqam (indeks) sifatida saqlanadi.
// Yangi savol qo'shsangiz, eng oxiriga qo'shing va eski testlar buzilmasligi uchun TOTAL ni qayta ko'rib chiqing.
export const QUESTIONS: Question[] = [
  {
    id: 'food',
    q: o('Sevimli taomim?', 'Моё любимое блюдо?', 'My favorite food?'),
    options: [o('Osh', 'Плов', 'Plov'), o('Shashlik', 'Шашлык', 'Shashlik'), o('Pitsa', 'Пицца', 'Pizza'), o('Sushi', 'Суши', 'Sushi'), o('Burger', 'Бургер', 'Burger'), o('Lag\'mon', 'Лагман', 'Lagman')],
  },
  {
    id: 'drink',
    q: o('Sevimli ichimligim?', 'Мой любимый напиток?', 'My favorite drink?'),
    options: [o('Choy', 'Чай', 'Tea'), o('Qahva', 'Кофе', 'Coffee'), o('Sharbat', 'Сок', 'Juice'), o('Gazlangan ichimlik', 'Газировка', 'Soda'), o('Suv', 'Вода', 'Water')],
  },
  {
    id: 'dessert',
    q: o('Sevimli shirinligim?', 'Мой любимый десерт?', 'My favorite dessert?'),
    options: [o('Tort', 'Торт', 'Cake'), o('Muzqaymoq', 'Мороженое', 'Ice cream'), o('Shokolad', 'Шоколад', 'Chocolate'), o('Pishiriq', 'Выпечка', 'Pastry'), o('Mevalar', 'Фрукты', 'Fruit')],
  },
  {
    id: 'car',
    q: o('Orzuimdagi mashina?', 'Машина моей мечты?', 'My dream car?'),
    options: [same('Mercedes'), same('BMW'), same('Tesla'), same('Toyota'), same('Chevrolet'), same('BYD')],
  },
  {
    id: 'home',
    q: o('Uy dizaynida qaysi uslub yoqadi?', 'Какой стиль интерьера мне нравится?', 'Which home style do I like?'),
    options: [o('Minimalizm', 'Минимализм', 'Minimalism'), o('Klassik', 'Классика', 'Classic'), o('Loft', 'Лофт', 'Loft'), o('Skandinav', 'Скандинавский', 'Scandinavian'), o('Sharqona', 'Восточный', 'Oriental')],
  },
  {
    id: 'season',
    q: o('Sevimli faslim?', 'Моё любимое время года?', 'My favorite season?'),
    options: [o('Bahor', 'Весна', 'Spring'), o('Yoz', 'Лето', 'Summer'), o('Kuz', 'Осень', 'Autumn'), o('Qish', 'Зима', 'Winter')],
  },
  {
    id: 'weather',
    q: o('Sevimli ob-havom?', 'Моя любимая погода?', 'My favorite weather?'),
    options: [o('Quyoshli', 'Солнечная', 'Sunny'), o('Yomg\'irli', 'Дождливая', 'Rainy'), o('Qorli', 'Снежная', 'Snowy'), o('Bulutli', 'Облачная', 'Cloudy')],
  },
  {
    id: 'color',
    q: o('Sevimli rangim?', 'Мой любимый цвет?', 'My favorite color?'),
    options: [o('Qora', 'Чёрный', 'Black'), o('Oq', 'Белый', 'White'), o('Ko\'k', 'Синий', 'Blue'), o('Yashil', 'Зелёный', 'Green'), o('Qizil', 'Красный', 'Red'), o('Pushti', 'Розовый', 'Pink')],
  },
  {
    id: 'music',
    q: o('Qaysi musiqani tinglayman?', 'Какую музыку я слушаю?', 'What music do I listen to?'),
    options: [o('Pop', 'Поп', 'Pop'), o('Rep', 'Рэп', 'Rap'), o('Rok', 'Рок', 'Rock'), o('Klassik', 'Классика', 'Classical'), o('Milliy', 'Национальная', 'Traditional'), same('Lo-fi')],
  },
  {
    id: 'trip',
    q: o('Dam olish uchun qayerga borardim?', 'Куда бы я поехал(а) отдыхать?', 'Where would I go on vacation?'),
    options: [o('Dengiz bo\'yi', 'К морю', 'Seaside'), o('Tog\'ga', 'В горы', 'Mountains'), o('Katta shaharga', 'В большой город', 'Big city'), o('Tabiatga', 'На природу', 'Countryside')],
  },
];

// Qo'shimcha tillardagi tarjimalarni savollarga biriktirish (bo'sh qator = inglizcha o'zgarishsiz)
for (const lg of EXTRA_LANGS) {
  QUESTIONS.forEach((qq, i) => {
    const row = EXTRA[lg].q[i];
    qq.q[lg] = row?.[0] || qq.q.en;
    qq.options.forEach((op, j) => {
      op[lg] = row?.[j + 1] || op.en;
    });
  });
}

export const TOTAL = QUESTIONS.length;

/** answers/guesses: har bir savol uchun variant indeksi */
export function validPicks(a: unknown): a is number[] {
  if (!Array.isArray(a) || a.length !== TOTAL) return false;
  return a.every((v, i) => Number.isInteger(v) && v >= 0 && v < QUESTIONS[i].options.length);
}

export function scoreOf(answers: number[], guesses: number[]): number {
  let n = 0;
  for (let i = 0; i < TOTAL; i++) if (answers[i] === guesses[i]) n++;
  return n;
}

export function percentOf(score: number, total: number = TOTAL): number {
  return total > 0 ? Math.round((score / total) * 100) : 0;
}

/** 0..3: foizga qarab daraja (matn sertifikatda chiqadi) */
export function tierOf(percent: number): 0 | 1 | 2 | 3 {
  if (percent >= 90) return 3;
  if (percent >= 70) return 2;
  if (percent >= 40) return 1;
  return 0;
}

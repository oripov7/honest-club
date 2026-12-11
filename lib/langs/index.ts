import { tr } from './tr';
import { es } from './es';
import { pt } from './pt';
import { id } from './id';
import { kk } from './kk';
import { ar } from './ar';
import { fa } from './fa';

export const EXTRA_LANGS = ['tr', 'ar', 'id', 'es', 'pt', 'kk', 'fa'] as const;
export type ExtraLang = (typeof EXTRA_LANGS)[number];

export type LangPack = { ui: Record<string, string>; q: string[][] };
export const EXTRA: Record<ExtraLang, LangPack> = { tr, ar, id, es, pt, kk, fa };

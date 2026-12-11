const DEFAULT_TZ = 'Asia/Tashkent';

/** Berilgan vaqt zonasi bo'yicha bugungi sana, YYYY-MM-DD ko'rinishida. */
export function todayIn(tz: string, now: Date = new Date()): string {
  const make = (zone: string) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  try {
    return make(tz);
  } catch {
    return make(DEFAULT_TZ);
  }
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** a - b (kunlarda) */
export function diffDays(a: string, b: string): number {
  return Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000);
}

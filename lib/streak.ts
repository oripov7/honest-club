import { addDays } from './dates';

export type FastRow = { user_id: number; fast_date: string; status: string };

const COUNTS = new Set(['fasted', 'excused']);

/**
 * Guruh seriyasi: ketma-ket nechta kun a'zolarning kamida `threshold` qismi
 * "tutdi" yoki "uzrli" deb belgilagan. Bugun hali yetarli bo'lmasa, kecha
 * bilan tugaydigan seriya saqlanib turadi (kun tugamaguncha seriya uzilmaydi).
 */
export function groupStreak(
  rows: FastRow[],
  memberCount: number,
  today: string,
  threshold: number,
  maxDays = 120,
): number {
  if (memberCount <= 0) return 0;
  const perDay = new Map<string, Set<number>>();
  for (const r of rows) {
    if (!COUNTS.has(r.status)) continue;
    let set = perDay.get(r.fast_date);
    if (!set) {
      set = new Set();
      perDay.set(r.fast_date, set);
    }
    set.add(r.user_id);
  }
  const ok = (d: string) => (perDay.get(d)?.size ?? 0) / memberCount >= threshold;
  let day = ok(today) ? today : addDays(today, -1);
  let streak = 0;
  while (streak < maxDays && ok(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

/** Bitta odamning joriy seriyasi (tutdi yoki uzrli kunlar ketma-ketligi). */
export function userStreak(days: Set<string>, today: string, maxDays = 120): number {
  let day = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (streak < maxDays && days.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

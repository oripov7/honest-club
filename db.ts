import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

/** Supabase bilan server tomonidan ulanish (maxfiy kalit bilan). Brauzerga hech qachon berilmaydi. */
export function db(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('SUPABASE_URL yoki SUPABASE_SERVICE_ROLE_KEY kiritilmagan');
    client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return client;
}

type FastRowDb = { user_id: number; fast_date: string; status: string };

/**
 * Supabase bir so'rovda 1000 qatordan ko'p bermaydi, shuning uchun bo'lib-bo'lib olamiz.
 */
export async function fetchFasts(userIds: number[], from: string, to: string): Promise<FastRowDb[]> {
  if (userIds.length === 0) return [];
  const out: FastRowDb[] = [];
  const page = 1000;
  for (let offset = 0; offset < 50000; offset += page) {
    const { data, error } = await db()
      .from('fasts')
      .select('user_id, fast_date, status')
      .in('user_id', userIds)
      .gte('fast_date', from)
      .lte('fast_date', to)
      .order('fast_date', { ascending: true })
      .order('user_id', { ascending: true })
      .range(offset, offset + page - 1);
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as FastRowDb[];
    out.push(...rows);
    if (rows.length < page) break;
  }
  return out;
}

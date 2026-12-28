import { cache } from 'react';
import { ownMedia } from '@/lib/media';

/**
 * Server-side Supabase REST reader — TypeScript port of lib/supabase.php.
 *
 * Same contract as the PHP version: every page falls back to its static
 * content if these return null, so the site never breaks when Supabase is
 * offline / rate-limited.
 *
 * No cache: every read goes to Supabase, so a change in the dashboard shows
 * on the very next page load. The 3s timeout + static fallback still keep the
 * site up if Supabase is slow or down.
 */

function env(key: string): string | undefined {
  return process.env[key];
}

function urlFor(table: string, query: string): string | null {
  const base = env('NEXT_PUBLIC_SUPABASE_URL');
  const anon = env('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!base || !anon) return null;
  return `${base.replace(/\/$/, '')}/rest/v1/${table}?${query}`;
}

/**
 * GET /rest/v1/{table}?{query} → parsed array, or null on any failure.
 * Never cached.
 */
async function sbFetchUncached<T = any>(
  table: string,
  query = 'select=*'
): Promise<T[] | null> {
  const url = urlFor(table, query);
  const anon = env('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!url || !anon) return null;

  try {
    const res = await fetch(url, {
      headers: { apikey: anon, Authorization: `Bearer ${anon}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? (data as T[]) : null;
  } catch {
    return null;
  }
}

/**
 * Same as above, but identical (table, query) reads within one page render share
 * a single request: React's cache() is per request, so data is never stale.
 */
export const sbFetch = cache(sbFetchUncached) as typeof sbFetchUncached;

/** Read one site_settings value (already-decoded JSON), or `fallback`. */
export async function sbSetting<T = any>(
  key: string,
  fallback: T
): Promise<T> {
  const rows = await sbFetch<{ key: string; value: any }>(
    'site_settings',
    'select=key,value'
  );
  if (!rows) return fallback;
  const row = rows.find((r) => r.key === key);
  return row ? (row.value as T) : fallback;
}

/** Prefix root-relative asset paths ("assets/…") with `base`; pass URLs through (the bucket's at our own address). */
export function sbAsset(path: string | null | undefined, base = '/'): string {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return ownMedia(path);
  return base + path.replace(/^\/+/, '');
}

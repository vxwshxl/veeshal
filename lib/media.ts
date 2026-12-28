/** The public bucket the films and photos are stored in. */
export const BUCKET = 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev';

/**
 * A film or photo at this site's own address: /media/… (next.config.mjs passes
 * it on to the bucket), so nobody is shown the storage host. Any other link
 * comes back as it is. Supabase and the fallbacks keep the bucket address.
 */
export function ownMedia(url: string): string {
  return url.startsWith(`${BUCKET}/`) ? '/media' + url.slice(BUCKET.length) : url;
}

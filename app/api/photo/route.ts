/**
 * GET /api/photo?src=<photo url>: the photo as a download.
 *
 * The photos live on the public R2 bucket, which sends no CORS headers, so a
 * browser can't save them under a name from this site. This passes one through
 * with Content-Disposition: attachment. Only the site's own bucket is allowed,
 * so it can't be used to fetch anything else.
 */
const BUCKET = 'pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev';

export async function GET(req: Request) {
  const src = new URL(req.url).searchParams.get('src') ?? '';
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return new Response('Bad photo link', { status: 400 });
  }
  if (url.protocol !== 'https:' || url.hostname !== BUCKET) {
    return new Response('Not a photo from this site', { status: 400 });
  }

  const res = await fetch(url, { signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (!res?.ok || !res.body) return new Response('Photo not found', { status: 404 });

  const type = res.headers.get('content-type') ?? 'application/octet-stream';
  if (!type.startsWith('image/')) return new Response('Not a photo', { status: 400 });

  const name = decodeURIComponent(url.pathname.split('/').pop() || 'photo').replace(/[^\w .()&-]+/g, '_');
  return new Response(res.body, {
    headers: {
      'Content-Type': type,
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'public, max-age=86400',
    },
  });
}

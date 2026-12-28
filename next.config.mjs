/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: { ignoreBuildErrors: false },
  // Allow Supabase storage + R2 media as plain <img> (we keep markup identical, no next/image).
  images: { unoptimized: true },
  // Static chaicode microsites (cursor, mintlify, february) live in /public.
  // Their asset paths were absolutised, so we just serve index.html at the
  // clean URL (no trailing slash — avoids Next's slash-normalisation loop).
  async rewrites() {
    return [
      // Films and photos live in a public R2 bucket; visitors only ever see
      // veeshal.me/media/… (lib/media.ts makes the links).
      { source: '/media/:path*', destination: 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/:path*' },
      { source: '/chaicode/cursor', destination: '/chaicode/cursor/index.html' },
      { source: '/chaicode/mintlify', destination: '/chaicode/mintlify/index.html' },
      { source: '/chaicode/february', destination: '/chaicode/february/index.html' },
    ];
  },
  // The earnings page moved to /trustmrr; old links and shared previews follow it.
  async redirects() {
    return [
      { source: '/earnings', destination: '/trustmrr', permanent: true },
      { source: '/earnings/og.png', destination: '/trustmrr/og.png', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Static assets we copied verbatim from the PHP site get long cache + immutable.
        // Edits bust the cache via the ?v=<buildId> query our Scripts component appends.
        source: '/:all*(css|js|svg|png|jpg|jpeg|webp|ico|woff|woff2|mp4|pdf)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // The bucket's files can be replaced under the same name: a day, not a year.
        source: '/media/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
      },
    ];
  },
};

export default nextConfig;

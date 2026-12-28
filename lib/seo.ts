import { sbFetch } from '@/lib/supabase';
import type { WorkItem } from '@/lib/projects';

/**
 * What search and answer engines read: who Veeshal is (schema.org Person),
 * the projects as an ItemList, and plain text for llms.txt. Everything comes
 * from the same live data the pages show, so it never drifts from them.
 */

export const SITE = 'https://veeshal.me';

/** A page-relative address with the site in front, for structured data and llms.txt. */
export const absolute = (url: string) => (url.startsWith('/') ? SITE + url : url);
export const NAME = 'Veeshal D. Bodosa';
export const ROLE = 'Full-stack developer and video editor';
export const PLACE = { locality: 'Kokrajhar', region: 'Assam', country: 'India' };

const SOCIAL_FALLBACK = [
  'https://www.youtube.com/@vxwshxl',
  'https://www.instagram.com/vxwshxl',
  'https://github.com/vxwshxl',
  'https://www.linkedin.com/in/vxwshxl',
  'https://x.com/vxwshxl',
  'https://www.facebook.com/vxwshxl',
];

export async function socialLinks(): Promise<string[]> {
  const rows = await sbFetch<{ url: string }>('social_links', 'select=url&visible=eq.true&order=sort');
  const urls = (rows ?? []).map((r) => r.url).filter((u) => /^https?:\/\//.test(u));
  return urls.length ? urls : SOCIAL_FALLBACK;
}

export const plain = (html: string | null | undefined) =>
  (html ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function personLd(sameAs: string[]) {
  return {
    '@type': 'Person',
    '@id': `${SITE}/#person`,
    name: NAME,
    url: SITE,
    jobTitle: ROLE,
    worksFor: { '@type': 'Organization', name: 'Bodo Okhrang Tech Pvt. Ltd.', url: 'https://bodookhrang.com' },
    address: {
      '@type': 'PostalAddress',
      addressLocality: PLACE.locality,
      addressRegion: PLACE.region,
      addressCountry: PLACE.country,
    },
    knowsAbout: ['Web development', 'Next.js', 'Supabase', 'Mobile apps', 'Video editing', 'Colour grading', 'Final Cut Pro'],
    sameAs,
  };
}

/** One project as schema.org: a film is a VideoObject-like CreativeWork, a build a WebSite/app. */
export function projectLd(p: WorkItem) {
  const description = plain(p.desc) || undefined;
  const base = {
    name: plain(p.name),
    description,
    image: p.media ? absolute(p.media) : undefined,
    creator: { '@id': `${SITE}/#person` },
    dateCreated: p.year ? p.year.match(/\d{4}/)?.[0] : undefined,
    genre: p.label ? plain(p.label) : undefined,
  };
  if (p.cat === 'video') {
    return { '@type': 'CreativeWork', ...base, url: p.url ?? (p.video ? absolute(p.video) : undefined), ...(p.video ? { video: { '@type': 'VideoObject', name: base.name, contentUrl: absolute(p.video), thumbnailUrl: p.media ? absolute(p.media) : undefined, description } } : {}) };
  }
  if (p.cat === 'design') return { '@type': 'VisualArtwork', ...base, url: p.image ? absolute(p.image) : undefined };
  return { '@type': 'WebSite', ...base, url: p.url ?? undefined };
}

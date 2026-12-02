import type { MetadataRoute } from 'next';
import slugs from '@/content/blogs/_slugs.json';

/** Every public page, including each blog post. Replaces the old hand-written sitemap.xml. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']) => ({
    url: `https://veeshal.me${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    page('/', 1, 'weekly'),
    page('/projects', 0.9, 'daily'),
    page('/earnings', 0.8, 'daily'),
    page('/timeline', 0.7, 'monthly'),
    page('/blogs', 0.7, 'weekly'),
    page('/chaicode', 0.6, 'monthly'),
    page('/vee', 0.5, 'monthly'),
    ...(slugs as string[]).map((s) => page(`/blogs/${s}`, 0.6, 'yearly')),
  ];
}

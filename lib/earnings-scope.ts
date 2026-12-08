/**
 * Which earnings each board shows. Kept apart from lib/earnings.ts so the
 * client board can import it without the feed-reading server code.
 *   projects  client work, products and videos
 *   timeline  the internship and the hackathon prizes
 *   lifetime  everything (/trustmrr, the home page)
 */
// A type-only import: nothing of the server code comes with it.
import type { Group } from '@/lib/earnings';

export type Scope = 'projects' | 'timeline' | 'lifetime';

/** The timeline's own entries that are also projects: the IIT Guwahati internship. */
export const TIMELINE_KEYS = new Set(['iitgtic.itsjeu.com']);

export const inScope = (scope: Scope, p: { group: Group; key: string }) =>
  scope === 'projects' ? p.group !== 'hackathon' : scope === 'timeline' ? p.group === 'hackathon' || TIMELINE_KEYS.has(p.key) : true;

type SourceLike = {
  key: string;
  name: string;
  group: Group;
  total: number;
  totalRevenue: number | null;
  runRate: number;
};

/**
 * Where a board's revenue comes from, largest first: each project on its own,
 * the hackathon prizes together. `revenue` is the whole (sales, a full prize,
 * or what I was paid); `earned` is my part of it. Share banners, structured
 * data and llms.txt read this, so they match the revenue chart.
 */
export function revenueBySource(projects: SourceLike[], scope: Scope) {
  const shown = projects.filter((p) => inScope(scope, p) && (p.total > 0 || p.runRate > 0));
  const prizes = shown.filter((p) => p.group === 'hackathon');
  const rows = [
    ...shown.filter((p) => p.group !== 'hackathon').map((p) => ({ key: p.key, name: p.name, revenue: p.totalRevenue ?? p.total, earned: p.total, prize: false })),
    ...(prizes.length
      ? [{
          key: 'hackathons',
          name: 'Hackathon prizes',
          revenue: prizes.reduce((s, p) => s + (p.totalRevenue ?? p.total), 0),
          earned: prizes.reduce((s, p) => s + p.total, 0),
          prize: true,
        }]
      : []),
  ].filter((r) => r.revenue > 0);
  return rows.sort((a, b) => b.revenue - a.revenue);
}

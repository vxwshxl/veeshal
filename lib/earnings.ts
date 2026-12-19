/**
 * Earnings: one board for every project that pays, and one endpoint for it
 * (`/api/earnings`).
 *
 * Each project reports in the same shape (contract v1) from its own
 * `GET /api/earnings`, guarded by a shared bearer token (EARNINGS_TOKEN):
 *
 *   { version: 1, project, currency: "INR", kind: "recurring" | "one_time",
 *     months: [{ month: "YYYY-MM", earned, gross?, revenue? }],
 *     run_rate?, labels?: { earned?, gross? } }
 *
 *   earned   what I make from it that month (a fee paid, my profit share)
 *   gross    the figure it comes out of, when there is one (shop profit, billed)
 *   revenue  the business's own sales that month, when it is worth showing
 *   run_rate what a normal month brings now; else the last full month's earned
 *
 * Hackathon prizes come from lib/prizes.ts: my share is the earning, the
 * full prize the revenue. A project with no feed (a one-off build) is entered
 * by hand below. To add a
 * project: give it a feed that follows the contract, and a line in SOURCES.
 * A feed that is down is shown as unavailable, never as zero earnings.
 */

import { HACKATHONS, myShare } from '@/lib/prizes';

export type Kind = 'recurring' | 'one_time';
/** A project (client work, a product), a video made for a client, or a hackathon prize.
 *  Videos are paid work like projects: they count in the project totals and
 *  only get their own heading on the board. */
export type Group = 'project' | 'video' | 'hackathon';
export type EarnMonth = { month: string; earned: number; gross?: number; revenue?: number };

type Feed = {
  version: 1;
  kind?: Kind;
  months: EarnMonth[];
  run_rate?: number;
  labels?: { earned?: string; gross?: string; revenue?: string };
};

type Source = {
  /** Matches the project's link (workKey), so the card can borrow its icon. */
  key: string;
  name: string;
  line: string;
  url: string;
  kind: Kind;
  /** The project's own /api/earnings. */
  feed?: string;
  /** Payments entered by hand, for work with no feed. `revenue` is the whole
   *  amount when mine is a share of it (a prize split with a team). */
  manual?: { month: string; earned: number; revenue?: number; note?: string }[];
  group?: Group;
  /** A square thumbnail for the card, when the work has no icon in WORK (videos). */
  icon?: string;
  /** Hackathons: team size and placing. */
  team?: number;
  result?: string;
  /** Card wording for a one-off, e.g. 'stipend' (default 'one-time'), and its figure's label. */
  badge?: string;
  earnedLabel?: string;
  /** The label for the whole, when mine is a share of it. */
  revenueLabel?: string;
  /** When the work ran (YYYY-MM), when that isn't when it paid: the
   *  internship ran July to October and paid in December. */
  span?: { from: string; to: string };
};

export const SOURCES: Source[] = [
  {
    key: 'iitgtic.itsjeu.com',
    name: 'IIT Guwahati TIC',
    line: 'Internship, July to October 2026: the admin console, APIs and database',
    url: 'https://iitgtic.itsjeu.com',
    kind: 'one_time',
    badge: 'stipend',
    earnedLabel: 'My stipend',
    revenueLabel: 'Paid to the team (2)',
    span: { from: '2026-07', to: '2026-10' },
    // ₹1,60,000 for the work, split between the two interns.
    manual: [{ month: '2026-12', earned: 80000, revenue: 160000, note: 'Internship stipend, paid after handover' }],
  },
  {
    key: 'flopshop.okhrang.com',
    name: 'FlopShop',
    line: 'Late-night snack shop for a hostel',
    url: 'https://flopshop.okhrang.com',
    kind: 'recurring',
    feed: 'https://flopshop.okhrang.com/api/earnings',
  },
  {
    // Every agency on SecurityERP (NBSS, Engkhong …): the feed adds their software fees up.
    key: 'securityerp.okhrang.com',
    name: 'SecurityERP',
    line: 'Security agency software, billed per account',
    url: 'https://securityerp.okhrang.com',
    kind: 'recurring',
    icon: '/assets/work/securityerp.webp',
    feed: 'https://securityerp.okhrang.com/api/earnings',
  },
  {
    // A video entry's key is its file link, the way workKey() writes it.
    key: 'pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/guardian%20of%20the%20greens%20-%20documentary.mp4',
    name: 'Guardian of the Greens',
    line: 'Wildlife documentary, edited and graded for a client',
    url: 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/Guardian%20of%20the%20Greens%20-%20Documentary.mp4',
    kind: 'one_time',
    group: 'video',
    icon: '/assets/work/guardian-thumb.webp',
    manual: [{ month: '2026-11', earned: 1500, note: 'Edit and colour grade' }],
  },
  {
    // A YouTube entry's key is its watch link, the way workKey() writes it.
    key: 'youtube.com/watch?v=mw1wzdn_0mc',
    name: 'Simang',
    line: 'Official lyric video for Ranzasha and Jery Brahma',
    url: 'https://www.youtube.com/watch?v=Mw1wZDn_0mc',
    kind: 'one_time',
    group: 'video',
    icon: '/assets/work/simang-thumb.webp',
    manual: [{ month: '2026-12', earned: 2000, note: 'Lyric video' }],
  },
  {
    key: 'okhrang.com',
    name: 'Okhrang',
    line: 'A.I. language platform, Pro subscriptions',
    url: 'https://okhrang.com',
    kind: 'recurring',
    feed: 'https://okhrang.com/api/earnings',
  },
  // Hackathon prizes: my share counts as earnings, the full prize as revenue.
  ...HACKATHONS.map(
    (h): Source => ({
      key: `hackathon/${h.slug}`,
      name: h.name,
      line: `${h.result} · ${h.place}`,
      url: '/timeline',
      kind: 'one_time',
      group: 'hackathon',
      icon: h.icon,
      team: h.team,
      result: h.result,
      manual: [{ month: h.month, earned: myShare(h), revenue: h.prize }],
    })
  ),
];


export type ProjectEarnings = {
  key: string;
  name: string;
  line: string;
  url: string;
  kind: Kind;
  months: EarnMonth[];
  total: number;
  totalGross: number | null;
  totalRevenue: number | null;
  runRate: number;
  labels: { earned: string; gross: string | null; revenue: string | null };
  available: boolean;
  group: Group;
  icon?: string;
  team?: number;
  result?: string;
  badge?: string;
  /** When it ran (YYYY-MM): from the span, else the first and last months it
   *  paid. `to` is null while it still runs (a recurring project). */
  period: { from: string; to: string | null } | null;
};

export type EarningsBoard = {
  currency: 'INR';
  updated: string;
  /** The last 12 months, oldest first (YYYY-MM, India time). */
  window: string[];
  /** Every source: projects and hackathon prizes (see `group`). */
  projects: ProjectEarnings[];
  /** Projects and videos (no prizes): what /projects and its share banner show. */
  total: number;
  total12: number;
  monthlyRate: number;
  /** Everything, hackathons included: mine, and the whole the work brought in. */
  lifetime: { earned: number; revenue: number; since: string | null };
};

/** YYYY-MM in India time, `back` months before now. */
function istMonth(back = 0): string {
  const now = new Date(Date.now() + 5.5 * 3600_000);
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

async function readFeed(url: string): Promise<Feed | null> {
  const token = process.env.EARNINGS_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const feed = (await res.json()) as Feed;
    return feed?.version === 1 && Array.isArray(feed.months) ? feed : null;
  } catch {
    return null;
  }
}

const round = (n: number) => Math.round(n * 100) / 100;

export async function getEarnings(): Promise<EarningsBoard> {
  const current = istMonth(0);
  const window = Array.from({ length: 12 }, (_, i) => istMonth(11 - i));

  const projects = await Promise.all(
    SOURCES.map(async (src): Promise<ProjectEarnings> => {
      const feed = src.feed ? await readFeed(src.feed) : null;
      const months: EarnMonth[] = feed
        ? feed.months.map((m) => ({
            month: m.month,
            earned: Number(m.earned) || 0,
            ...(m.gross != null ? { gross: Number(m.gross) } : {}),
            ...(m.revenue != null ? { revenue: Number(m.revenue) } : {}),
          }))
        : (src.manual ?? []).map((m) => ({ month: m.month, earned: m.earned, ...(m.revenue != null ? { revenue: m.revenue } : {}) }));
      months.sort((a, b) => a.month.localeCompare(b.month));
      const total = round(months.reduce((s, m) => s + m.earned, 0));
      const hasGross = months.some((m) => m.gross != null);
      const hasRevenue = months.some((m) => m.revenue != null);
      const lastFull = [...months].reverse().find((m) => m.month < current);
      const kind = feed?.kind ?? src.kind;
      const paid = months.filter((m) => m.earned > 0).map((m) => m.month);
      const period = src.span
        ? { from: src.span.from, to: src.span.to }
        : paid.length
          ? { from: paid[0], to: kind === 'recurring' ? null : paid[paid.length - 1] }
          : null;
      return {
        key: src.key,
        name: src.name,
        line: src.line,
        url: src.url,
        kind,
        months,
        total,
        totalGross: hasGross ? round(months.reduce((s, m) => s + (m.gross ?? 0), 0)) : null,
        totalRevenue: hasRevenue ? round(months.reduce((s, m) => s + (m.revenue ?? 0), 0)) : null,
        runRate: kind === 'recurring' ? round(feed?.run_rate ?? lastFull?.earned ?? 0) : 0,
        labels:
          src.group === 'hackathon'
            ? { earned: (src.team ?? 1) > 1 ? `My share (1 of ${src.team})` : 'My prize', gross: null, revenue: (src.team ?? 1) > 1 ? 'Prize' : null }
            : {
                earned: feed?.labels?.earned ?? src.earnedLabel ?? 'Earned',
                gross: hasGross ? feed?.labels?.gross ?? 'Gross' : null,
                revenue: hasRevenue ? feed?.labels?.revenue ?? src.revenueLabel ?? 'Revenue' : null,
              },
        available: !src.feed || !!feed,
        group: src.group ?? 'project',
        icon: src.icon,
        team: src.team,
        result: src.result,
        badge: src.badge,
        period,
      };
    })
  );

  // Most earned first. A recurring project that has matched a one-off sits above it.
  projects.sort((a, b) => b.total - a.total || (a.kind === 'recurring' ? -1 : 1) - (b.kind === 'recurring' ? -1 : 1));
  // Hackathons read as a record instead: newest year first, then the biggest
  // prize, then my share, then the latest month.
  const won = (p: ProjectEarnings) => p.months.find((m) => m.earned > 0)?.month ?? '';
  const prizes = projects
    .filter((p) => p.group === 'hackathon')
    .sort(
      (a, b) =>
        won(b).slice(0, 4).localeCompare(won(a).slice(0, 4)) ||
        (b.totalRevenue ?? b.total) - (a.totalRevenue ?? a.total) ||
        b.total - a.total ||
        won(b).localeCompare(won(a))
    );
  projects.splice(0, projects.length, ...projects.filter((p) => p.group !== 'hackathon'), ...prizes);

  const inWindow = new Set(window);
  const work = projects.filter((p) => p.group !== 'hackathon');
  const firsts = projects.flatMap((p) => p.months.filter((m) => m.earned > 0).map((m) => m.month)).sort();
  return {
    currency: 'INR',
    updated: new Date().toISOString(),
    window,
    projects,
    total: round(work.reduce((s, p) => s + p.total, 0)),
    total12: round(work.reduce((s, p) => s + p.months.filter((m) => inWindow.has(m.month)).reduce((t, m) => t + m.earned, 0), 0)),
    monthlyRate: round(work.reduce((s, p) => s + p.runRate, 0)),
    lifetime: {
      earned: round(projects.reduce((s, p) => s + p.total, 0)),
      // The whole each one brought in: a full prize, FlopShop's sales, or what I was paid.
      revenue: round(projects.reduce((s, p) => s + (p.totalRevenue ?? p.total), 0)),
      since: firsts[0] ?? null,
    },
  };
}

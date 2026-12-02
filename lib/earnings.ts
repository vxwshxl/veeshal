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
 * A project with no feed (a one-off build) is entered by hand below. To add a
 * project: give it a feed that follows the contract, and a line in SOURCES.
 * A feed that is down is shown as unavailable, never as zero earnings.
 */

export type Kind = 'recurring' | 'one_time';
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
  /** Payments entered by hand, for work with no feed. */
  manual?: { month: string; earned: number; note?: string }[];
};

export const SOURCES: Source[] = [
  {
    key: 'iitgtic.itsjeu.com',
    name: 'IIT Guwahati TIC',
    line: 'Website, jobs board and consoles for an incubator',
    url: 'https://iitgtic.itsjeu.com',
    kind: 'one_time',
    manual: [{ month: '2026-12', earned: 80000, note: 'Build and handover' }],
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
    key: 'nbsskokrajhar.com',
    name: 'NBSS Kokrajhar',
    line: 'Security agency software, billed per account',
    url: 'https://nbsskokrajhar.com',
    kind: 'recurring',
    feed: 'https://nbsskokrajhar.com/api/earnings',
  },
  {
    // A video entry's key is its file link, the way workKey() writes it.
    key: 'pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/guardian%20of%20the%20greens%20-%20documentary.mp4',
    name: 'Guardian of the Greens',
    line: 'Wildlife documentary, edited and graded for a client',
    url: 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/Guardian%20of%20the%20Greens%20-%20Documentary.mp4',
    kind: 'one_time',
    manual: [{ month: '2026-11', earned: 1500, note: 'Edit and colour grade' }],
  },
  {
    key: 'okhrang.com',
    name: 'Okhrang',
    line: 'A.I. language platform, Pro subscriptions',
    url: 'https://okhrang.com',
    kind: 'recurring',
    feed: 'https://okhrang.com/api/earnings',
  },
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
};

export type EarningsBoard = {
  currency: 'INR';
  updated: string;
  /** The last 12 months, oldest first (YYYY-MM, India time). */
  window: string[];
  projects: ProjectEarnings[];
  total: number;
  total12: number;
  monthlyRate: number;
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
        : (src.manual ?? []).map((m) => ({ month: m.month, earned: m.earned }));
      months.sort((a, b) => a.month.localeCompare(b.month));
      const total = round(months.reduce((s, m) => s + m.earned, 0));
      const hasGross = months.some((m) => m.gross != null);
      const hasRevenue = months.some((m) => m.revenue != null);
      const lastFull = [...months].reverse().find((m) => m.month < current);
      const kind = feed?.kind ?? src.kind;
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
        labels: {
          earned: feed?.labels?.earned ?? 'Earned',
          gross: hasGross ? feed?.labels?.gross ?? 'Gross' : null,
          revenue: hasRevenue ? feed?.labels?.revenue ?? 'Revenue' : null,
        },
        available: !src.feed || !!feed,
      };
    })
  );

  // Most earned first. A recurring project that has matched a one-off sits above it.
  projects.sort((a, b) => b.total - a.total || (a.kind === 'recurring' ? -1 : 1) - (b.kind === 'recurring' ? -1 : 1));

  const inWindow = new Set(window);
  return {
    currency: 'INR',
    updated: new Date().toISOString(),
    window,
    projects,
    total: round(projects.reduce((s, p) => s + p.total, 0)),
    total12: round(projects.reduce((s, p) => s + p.months.filter((m) => inWindow.has(m.month)).reduce((t, m) => t + m.earned, 0), 0)),
    monthlyRate: round(projects.reduce((s, p) => s + p.runRate, 0)),
  };
}

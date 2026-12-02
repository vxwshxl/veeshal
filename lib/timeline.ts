// Extras for a timeline entry that the timeline_events table has no columns for:
// outbound links and a certificate PDF opened in the in-page viewer. Keyed by the
// event's title, the same way lib/work.ts adds details to projects.

export type TimelineDetail = {
  label: string;
  /** Main line. Inline links as [text](url); \n starts a new line. */
  value?: string;
  /** Second, lighter line (a designation, a date range, a unit). */
  sub?: string;
  /** Shown as small tags instead of a line of text. */
  chips?: string[];
  /** Spans both columns of the grid. */
  wide?: boolean;
  /** A rupee figure: shown in the earnings popups, not on /timeline itself. */
  money?: boolean;
};

export type TimelineExtra = {
  /** Label / value rows shown under the short description. */
  details?: TimelineDetail[];
  links?: { label: string; href: string }[];
  pdf?: { label: string; href: string; title: string };
};

import { HACKATHONS, myShare } from '@/lib/prizes';

export const IITGTIC_TITLE = 'Internship at IIT Guwahati Technology Incubation Centre';

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

/** Prize rows for each hackathon, from lib/prizes.ts (the same list the earnings board counts). */
const PRIZE_EXTRAS: Record<string, TimelineExtra> = Object.fromEntries(
  HACKATHONS.map((h) => [
    h.title,
    {
      details: [
        { label: 'Prize won', value: inr(h.prize), sub: h.result, money: true },
        { label: 'Team', value: h.team > 1 ? `${h.team} people` : 'Solo' },
        { label: 'My share', value: inr(myShare(h)), sub: h.team > 1 ? `1 of ${h.team}` : 'solo', wide: true, money: true },
      ],
    },
  ])
);

export const TIMELINE_EXTRAS: Record<string, TimelineExtra> = {
  ...PRIZE_EXTRAS,
  [IITGTIC_TITLE]: {
    details: [
      { label: 'Role', value: 'Software Development Intern', sub: 'Admin console, backend and database' },
      { label: 'Duration', value: '3 months', sub: '13 July to October 2026' },
      { label: 'Stipend', value: '₹80,000', sub: 'my share of ₹1,60,000 for the team', money: true },
      { label: 'Team', value: 'With [Jeu Machahary](http://itsjeu.com/)', sub: 'Two-intern team' },
      { label: 'What we built', wide: true, chips: ['Public website', 'Founder console', 'Incubation review + screening calls', 'Job board', 'Admin console'] },
      { label: 'My part', wide: true, value: 'The TIC admin console, its backend APIs and the Supabase database' },
      { label: 'Tech stack', wide: true, chips: ['SvelteKit', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel', 'Resend', 'Cloudflare Turnstile'] },
      { label: 'Scale', wide: true, value: '16 console sections · 6 staff roles\n21 tables with Row Level Security' },
      { label: 'Guide', value: 'Mr. Sanket Umap', sub: 'Programme Outreach Officer, IITG-TIC' },
      { label: 'Certified by', value: 'Ms. Urmi Buragohain', sub: 'Chief Executive Officer, IITG-TIC' },
    ],
    links: [{ label: 'iitgtic.itsjeu.com', href: 'https://iitgtic.itsjeu.com' }],
    pdf: {
      label: 'View certificate',
      href: '/certificates/Veeshal-D-Bodosa_IITG-TIC-Internship-Certificate.pdf',
      title: 'Certificate of Internship Completion · IITG-TIC',
    },
  },
};

/** Anchor ids for the entries the earnings cards point at (/timeline#<slug>). */
export const IITGTIC_SLUG = 'iitg-tic';
export const EVENT_SLUG: Record<string, string> = {
  [IITGTIC_TITLE]: IITGTIC_SLUG,
  ...Object.fromEntries(HACKATHONS.map((h) => [h.title, h.slug])),
};

/** Earnings card key -> the timeline entry whose popup it opens. */
export const EARN_EVENT: Record<string, string> = {
  'iitgtic.itsjeu.com': IITGTIC_TITLE,
  ...Object.fromEntries(HACKATHONS.map((h) => [`hackathon/${h.slug}`, h.title])),
};

export const eventDialogId = (title: string) => `tl-${EVENT_SLUG[title] ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

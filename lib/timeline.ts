// Extras for a timeline entry that the timeline_events table has no columns for:
// outbound links and a certificate PDF opened in the in-page viewer. Keyed by the
// event's title, the same way lib/work.ts adds details to projects.

export type TimelineExtra = {
  /** Label / value rows shown under the short description. */
  details?: { label: string; value: string }[];
  links?: { label: string; href: string }[];
  pdf?: { label: string; href: string; title: string };
};

export const IITGTIC_TITLE = 'Internship at IIT Guwahati Technology Incubation Centre';

export const TIMELINE_EXTRAS: Record<string, TimelineExtra> = {
  [IITGTIC_TITLE]: {
    details: [
      { label: 'Role', value: 'Software Development Intern' },
      { label: 'Duration', value: '13 Jul to Oct 2026 · 4 months' },
      { label: 'Stipend', value: '₹80,000 · paid internship' },
      { label: 'Team', value: '2 interns · with Jeu Machahary' },
      { label: 'What we built', value: 'Public website, founder console, incubation review with screening calls, job board, admin console' },
      { label: 'My part', value: 'TIC admin console, its backend APIs and the database' },
      { label: 'Tech stack', value: 'SvelteKit · TypeScript · Supabase (PostgreSQL) · Vercel · Resend · Turnstile' },
      { label: 'Scale', value: '16 console sections · 6 staff roles · 21 tables with Row Level Security' },
      { label: 'Guide', value: 'Mr. Sanket Umap, Programme Outreach Officer' },
      { label: 'Certified by', value: 'Ms. Urmi Buragohain, CEO, IITG-TIC' },
    ],
    links: [{ label: 'iitgtic.itsjeu.com', href: 'https://iitgtic.itsjeu.com' }],
    pdf: {
      label: 'View certificate',
      href: '/certificates/Veeshal-D-Bodosa_IITG-TIC-Internship-Certificate.pdf',
      title: 'Certificate of Internship Completion · IITG-TIC',
    },
  },
};

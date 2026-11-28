// Extras for a timeline entry that the timeline_events table has no columns for:
// outbound links and a certificate PDF opened in the in-page viewer. Keyed by the
// event's title, the same way lib/work.ts adds details to projects.

export type TimelineExtra = {
  links?: { label: string; href: string }[];
  pdf?: { label: string; href: string; title: string };
};

export const IITGTIC_TITLE = 'Internship at IIT Guwahati Technology Incubation Centre';

export const TIMELINE_EXTRAS: Record<string, TimelineExtra> = {
  [IITGTIC_TITLE]: {
    links: [{ label: 'iitgtic.itsjeu.com', href: 'https://iitgtic.itsjeu.com' }],
    pdf: {
      label: 'View certificate',
      href: '/certificates/Veeshal-D-Bodosa_IITG-TIC-Internship-Certificate.pdf',
      title: 'Certificate of Internship Completion · IITG-TIC',
    },
  },
};

/**
 * Hackathon prizes: one list that both the earnings board and the timeline
 * cards read, so a prize is entered once. `title` matches the timeline event's
 * title exactly. Earnings count only my share (prize / team); the full prize
 * is shown beside it as the revenue.
 */
export type Hackathon = {
  slug: string;
  title: string;
  /** Short name for cards, without the year: the cards add ", 2026". */
  name: string;
  result: string;
  place: string;
  /** Month the prize was won, YYYY-MM. */
  month: string;
  prize: number;
  team: number;
  /** Square thumbnail: the host university's emblem. */
  icon: string;
};

export const HACKATHONS: Hackathon[] = [
  { slug: 'octavate-2026', title: 'OCTAVATE Hackathon, NEST Cluster at IIT Guwahati', name: 'OCTAVATE', result: 'First runner up', place: 'NEST Cluster, IIT Guwahati', month: '2026-08', prize: 20000, team: 3, icon: '/assets/work/hackathon-octavate.webp' },
  { slug: 'negc-2026', title: 'AI & Innovation at NEGC 2026, USTM', name: 'AI & Innovation at NEGC', result: 'Winner', place: 'USTM', month: '2026-03', prize: 20000, team: 3, icon: '/assets/work/hackathon-negc.webp' },
  { slug: 'prajukti-2026', title: 'Prajukti 2026 GCU Hackathon', name: 'Prajukti', result: 'Winner', place: 'Girijananda Chowdhury University', month: '2026-03', prize: 20000, team: 4, icon: '/assets/work/hackathon-prajukti.webp' },
  { slug: 'codestellation-2026', title: 'Codestellation, under CodeWar 7.0 at AEC', name: 'Codestellation', result: 'First runner up', place: 'CodeWar 7.0, Assam Engineering College', month: '2026-02', prize: 5000, team: 4, icon: '/assets/work/hackathon-codestellation.webp' },
  { slug: 'ideathon-2024', title: 'Ideathon — Where Ideas Compile', name: 'Ideathon', result: 'Winner', place: 'Royal Global University', month: '2024-11', prize: 2000, team: 1, icon: '/assets/work/hackathon-ideathon.webp' },
];

export const myShare = (h: Hackathon) => Math.round((h.prize / h.team) * 100) / 100;

export const byTitle = new Map(HACKATHONS.map((h) => [h.title, h]));

/**
 * The timeline's entries, read once for every page that shows them: the
 * /timeline page itself, and the popups the hackathon and internship cards
 * open on the earnings boards (home, /trustmrr).
 */
import { ownMedia } from '@/lib/media';
import { sbFetch } from '@/lib/supabase';
import { IITGTIC_TITLE } from '@/lib/timeline';

export type Ev = { title: string; description: string; tag: string; date_label: string; images: string[] | string };
/** An entry with its images resolved to the web-sized copies. */
export type TimelineEntry = { title: string; description: string; tag: string; date_label: string; images: string[] };



export const FALLBACK: Ev[] = [
  { title: IITGTIC_TITLE, description: "Rebuilt the IIT Guwahati Technology Incubation Centre\'s web platform as a two-intern team. I owned the staff side: the admin console, its backend and the database.", tag: 'Paid Internship', date_label: 'Jul - Oct 2026', images: ['/assets/timeline/iitgtic-certificate-full.webp', '/assets/timeline/iitgtic-website.webp', '/assets/timeline/iitgtic-admin-console.webp'] },
  { title: 'OCTAVATE Hackathon, NEST Cluster at IIT Guwahati', description: 'Hackathon held during OCTAVATE, the NEST Cluster Tech Conclave organised by the North Eastern Science and Technology Cluster at Indian Institute of Technology Guwahati from 10th to 12th August, 2026.', tag: 'First Runner Up', date_label: '10-12 Aug 2026', images: ['https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/NEST%20-%201.webp', 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/NEST%20-%200.webp', 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/NEST%20-%202.webp'] },
  { title: 'AI & Innovation at NEGC 2026, USTM', description: 'AI & Innovation... Awarded competition conducted during North East Graduate Congress-2026 held at University of Science & Technology Meghalaya from 26th–28th March, 2026.', tag: 'Winner', date_label: '26-28 Mar 2026', images: ['https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/AI%20%26%20Inno%202026%20-%201st.webp', 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/AI%20%26%20Inno%20-%201.webp', 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/AI%20%26%20Inno%20-%202.webp'] },
  { title: 'Prajukti 2026 GCU Hackathon', description: 'Prajukti 2026 GCU Hackathon held during GCU Varsity Week: EUPHUISM 2026 (Roots and Resilience) from 11th to 14th March, 2026.', tag: 'Winner', date_label: '11-14 Mar 2026', images: ['https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/Prajukti%202026%20-%201st.webp', 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/Prajukti%20-%201.webp', 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/Prajukti%20-%202.webp'] },
  { title: 'Codestellation, under CodeWar 7.0 at AEC', description: 'This Hackathon was held by Assam Engineering College (AEC) under CodeWar 7.0 part of Pyrokinesis 2026 organised by Coding Club, AEC named as Codestellation on 26 Feb 2026.', tag: 'First Runner Up', date_label: '26 Feb 2026', images: ['https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/CodeWar%202026%20-%202nd.webp', 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/CodeWar%20-%201.webp', 'https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/CodeWar%20-%202.webp'] },
  { title: 'Ideathon — Where Ideas Compile', description: 'First place at the Ideathon competition — a stage where raw ideas meet real execution. Pitched a solution that stood out from the crowd and brought home the win. The beginning of the grind.', tag: 'Winner', date_label: '27 NOV 2024', images: ['https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/Idea%20Comp%202024%20-%201st.webp'] },
];

// Web-sized copies uploaded to R2 by scripts/optimize-achievements.mjs, under
// achievement/web/. Some originals are 150MP camera exports that stall the main
// thread while decoding, so serve the copy whenever it exists.
export function parseImages(images: Ev['images']): string[] {
  if (Array.isArray(images)) return images;
  try { const v = JSON.parse(images); return Array.isArray(v) ? v : []; } catch { return []; }
}

// Whether a web copy exists rarely changes, so remember each answer for the life
// of the server process instead of asking R2 on every page view.
const webCopyKnown = new Map<string, string | null>();

export async function webCopies(srcs: string[]) {
  const map = new Map<string, string>();
  await Promise.all(srcs.map(async (src) => {
    const web = src.replace('/achievement/', '/achievement/web/');
    if (web === src) return;
    if (!webCopyKnown.has(src)) {
      try { webCopyKnown.set(src, (await fetch(web, { method: 'HEAD', cache: 'no-store' })).ok ? web : null); } catch { return; }
    }
    const hit = webCopyKnown.get(src);
    if (hit) map.set(src, hit);
  }));
  return map;
}

/** Every visible entry, in order, images swapped for their web copies. */
export async function timelineEntries(): Promise<TimelineEntry[]> {
  const items = (await sbFetch<Ev>('timeline_events', 'select=*&visible=eq.true&order=sort')) ?? FALLBACK;
  const web = await webCopies([...new Set(items.flatMap((ev) => parseImages(ev.images)))]);
  return items.map((ev) => ({
    title: ev.title,
    description: ev.description,
    tag: ev.tag,
    date_label: ev.date_label,
    images: parseImages(ev.images).map((src) => ownMedia(web.get(src) ?? src)),
  }));
}

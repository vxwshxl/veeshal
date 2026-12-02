import { getEarnings } from '@/lib/earnings';
import { allWork } from '@/lib/projects';
import { NAME, PLACE, ROLE, SITE, plain, socialLinks } from '@/lib/seo';

/**
 * llms.txt: the site in plain text for AI search and answer engines, so they
 * can quote who Veeshal is, what he has built and what it earns without
 * parsing the animated pages. Built from the same live data as the site.
 */
export const dynamic = 'force-dynamic';

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export async function GET() {
  const [board, work, links] = await Promise.all([getEarnings(), allWork(), socialLinks()]);
  const paying = board.projects.filter((p) => p.total > 0);
  const byCat = (cat: string) => work.filter((w) => w.cat === cat);
  const line = (w: (typeof work)[number]) => {
    const link = w.url ?? w.video ?? w.image ?? `${SITE}/projects`;
    const tools = [...new Set(w.stack.flatMap((g) => g.tools.map((t) => t.name)))].slice(0, 8).join(', ');
    return `- [${plain(w.name)}](${link}): ${plain(w.desc)}${w.role ? ` Role: ${plain(w.role)}.` : ''}${tools ? ` Built with: ${tools}.` : ''}${w.year ? ` ${plain(w.year)}.` : ''}`;
  };

  const text = `# ${NAME}

> ${ROLE} from ${PLACE.locality}, ${PLACE.region}, ${PLACE.country}. Founder of Bodo Okhrang Tech Pvt. Ltd. Builds web platforms and apps (Next.js, Supabase, Expo) for businesses in Northeast India, and edits and colour grades films (Final Cut Pro).

## Pages

- [Home](${SITE}/): introduction, showreel, paying projects, selected work, gallery, tech stack, contact
- [Projects and earnings](${SITE}/projects): every project in detail, with what each one earns, updated live
- [Earnings API](${SITE}/api/earnings): the same earnings as JSON
- [Timeline](${SITE}/timeline): milestones and achievements
- [Blogs](${SITE}/blogs): writing on JavaScript and web development
- [ChaiCode](${SITE}/chaicode): notes from the ChaiCode cohort

## Earnings (live, in Indian rupees)

- Earned so far: ${inr(board.total)}; in the last 12 months: ${inr(board.total12)}
- Recurring: ${inr(board.monthlyRate)} a month
${paying.map((p) => `- ${p.name}: ${p.kind === 'recurring' ? `${inr(p.runRate)}/month recurring, ${inr(p.total)} so far` : `${inr(p.total)} one-time`}. ${p.line}.`).join('\n')}

## Development

${byCat('development').map(line).join('\n')}

## Video

${byCat('video').map(line).join('\n')}

## Design

${byCat('design').map(line).join('\n')}

## Contact

- Email: work@veeshal.me
${links.map((u) => `- ${u}`).join('\n')}
`;

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  });
}

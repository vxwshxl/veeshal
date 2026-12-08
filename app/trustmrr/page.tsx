import type { Metadata } from 'next';
import '@/styles/css/v2.css';
import '@/styles/css/projectsPage.css';
import '@/styles/css/work.css';
import '@/styles/css/earnings.css';
import '@/styles/css/rework.css';
import '@/styles/css/lightbox.css';
import { allWork } from '@/lib/projects';
import { getEarnings } from '@/lib/earnings';
import { WORK, workKey } from '@/lib/work';
import { sbAsset } from '@/lib/supabase';
import { HACKATHONS } from '@/lib/prizes';
import { revenueBySource } from '@/lib/earnings-scope';
import { personLd, socialLinks, SITE, NAME } from '@/lib/seo';
import { ASSET_VERSION } from '@/lib/version';
import Scripts from '../Scripts';
import Loader from '../components/Loader';
import Chrome from '../components/Chrome';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import { WorkDialog } from '../components/Work';
import Earnings from '../components/Earnings';
import { TimelineDialog, earnEventDialogs } from '../components/TimelineDialog';
import { timelineEntries } from '@/lib/timeline-data';

// Live figures from every project's feed (each cached for ten minutes).
export const dynamic = 'force-dynamic';

const DESCRIPTION =
  'Everything Veeshal D. Bodosa has earned from his work since November 2024: client projects, products and hackathon prizes, counted as his own share, with the total revenue the work brought in beside it. Updated live.';

const BANNER_ALT =
  'Lifetime earnings of Veeshal D. Bodosa in rupees: what he earned, the total revenue his work brought in, and where it comes from';

/** A short fingerprint of what the banner shows, so its URL changes with the figures. */
function bannerVersion(board: Awaited<ReturnType<typeof getEarnings>>) {
  const shown = [
    board.lifetime.earned,
    board.lifetime.revenue,
    board.monthlyRate,
    ...revenueBySource(board.projects, 'lifetime').slice(0, 6).map((r) => `${r.key}:${Math.round(r.revenue)}`),
  ].join('|');
  let h = 5381;
  for (let i = 0; i < shown.length; i++) h = ((h * 33) ^ shown.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export async function generateMetadata(): Promise<Metadata> {
  const board = await getEarnings();
  const banner = { url: `/trustmrr/og.png?v=${bannerVersion(board)}`, width: 1200, height: 630, alt: BANNER_ALT, type: 'image/png' };
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images: [banner] },
    twitter: { ...metadata.twitter, images: [banner] },
  };
}

const metadata: Metadata = {
  title: 'TrustMRR · Veeshal D. Bodosa',
  description: DESCRIPTION,
  keywords: [
    'Veeshal D. Bodosa',
    'Veeshal Bodosa earnings',
    'lifetime earnings',
    'open revenue',
    'indie developer revenue',
    'freelance income India',
    'hackathon prize money',
    'FlopShop',
    'Okhrang',
    'NBSS Kokrajhar',
    'Kokrajhar',
    'Assam',
  ],
  alternates: { canonical: 'https://veeshal.me/trustmrr' },
  // The share banner is app/trustmrr/og.png/route.tsx, linked in generateMetadata.
  openGraph: {
    type: 'website',
    url: 'https://veeshal.me/trustmrr',
    siteName: 'Veeshal D. Bodosa',
    locale: 'en_IN',
    title: 'TrustMRR: monthly recurring revenue in rupees, and where the revenue comes from',
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TrustMRR: monthly recurring revenue in rupees, and where the revenue comes from',
    description: DESCRIPTION,
  },
};

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export default async function EarningsPage() {
  const [board, work, entries, sameAs] = await Promise.all([getEarnings(), allWork(), timelineEntries(), socialLinks()]);
  const icons = Object.fromEntries(board.projects.map((p) => [p.key, WORK[p.key] ? sbAsset(WORK[p.key].icon) : p.icon ?? null]));
  // Cards for projects open the same details popups as on /projects.
  const paidKeys = new Set(board.projects.filter((p) => p.group !== 'hackathon').map((p) => p.key));
  const items = work.filter((it) => paidKeys.has(workKey({ url: it.url, video: it.video })));
  const workDialogs = Object.fromEntries(items.map((it) => [workKey({ url: it.url, video: it.video }), it.id]));
  // Hackathon cards open their timeline entry; projects keep their project popup.
  const pop = earnEventDialogs(entries, Object.keys(workDialogs));
  const dialogs = { ...pop.dialogs, ...workDialogs };
  const prizeTotal = HACKATHONS.reduce((s, h) => s + h.prize, 0);
  const ld = earningsLd(board, sameAs);
  // The figures themselves sit in the panel below; the intro only says what it covers.
  const sourceCount = board.projects.filter((p) => p.total > 0 || p.runRate > 0).length;
  const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const sinceLabel = board.lifetime.since ? `${LONG_MONTHS[Number(board.lifetime.since.slice(5)) - 1]} ${board.lifetime.since.slice(0, 4)}` : 'the start';

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: "document.body.classList.add('is-loading');" }} />
      <Loader />
      <Chrome />
      <script
        type="application/ld+json"
        // For search and answer engines: the page, each source of revenue, and plain answers.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />

      <div className="page">
        <SiteHeader base="/" active="trustmrr" />

        <section className="garage-hero">
          <div className="hero-ghost" aria-hidden="true">the ledger — the ledger</div>
          <h1 className="garage-title">
            <span className="line"><span className="word">trust</span></span>
            <span className="line"><span className="word amp" style={{ color: 'var(--amber)' }}>mrr,</span></span>
            <span className="line"><span className="word">in rupees.</span></span>
          </h1>
          <div className="garage-sub">
            <p>
              What my work has earned: client projects, products and hackathon prizes. <b>My earnings</b> count only my share; <b>total revenue</b> is everything the work brought in, from a team&apos;s whole prize to FlopShop&apos;s sales.
            </p>
            <span className="garage-count mono">
              <span className="amber">{sourceCount}</span> sources · since {sinceLabel}
            </span>
          </div>
        </section>

        <Earnings board={board} icons={icons} dialogs={dialogs} scope="lifetime" />

        <section className="garage-outro">
          <h2 className="ot">want your project<br />on this <span className="amber">ledger?</span></h2>
          <a href="/#contact" className="btn-pill">let&apos;s build it together <span className="arr">→</span></a>
        </section>

        <SiteFooter giant={false} end={<a href="/">back to home →</a>} />
      </div>

      {items.map((p) => <WorkDialog key={p.id} item={p} />)}
      {pop.entries.map((e) => <TimelineDialog key={e.title} entry={e} />)}

      <Scripts src={['/js/loader.js', '/js/projectsPage.js', '/js/lightbox.js', '/js/workDialogs.js']} version={ASSET_VERSION} />
    </>
  );
}

/**
 * Structured data: the page about Veeshal, an ItemList of where the revenue
 * comes from, and FAQ answers that quote the same live figures the page shows.
 */
function earningsLd(board: Awaited<ReturnType<typeof getEarnings>>, sameAs: string[]) {
  const sources = revenueBySource(board.projects, 'lifetime');
  const total = sources.reduce((s, r) => s + r.revenue, 0) || 1;
  const since = board.lifetime.since ? `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(board.lifetime.since.slice(5)) - 1]} ${board.lifetime.since.slice(0, 4)}` : 'the start';
  const prizes = HACKATHONS.reduce((s, h) => s + h.prize, 0);
  const prizeMine = board.projects.filter((p) => p.group === 'hackathon').reduce((s, p) => s + p.total, 0);
  const recurring = board.projects.filter((p) => p.kind === 'recurring' && p.runRate > 0);
  const url = `${SITE}/trustmrr`;
  const faq = [
    {
      q: `How much has ${NAME} earned from his work?`,
      a: `${inr(board.lifetime.earned)} since ${since}, counting only his own share of team prizes and profits. The total revenue his work brought in is ${inr(board.lifetime.revenue)}.`,
    },
    {
      q: `Where does ${NAME}'s revenue come from?`,
      a: sources.map((r) => `${r.name}: ${inr(r.revenue)} (${Math.round((r.revenue / total) * 100) || '<1'}%)`).join('; ') + '.',
    },
    {
      q: `How much does ${NAME} earn each month?`,
      a: `${inr(board.monthlyRate)} a month in recurring income, from ${recurring.map((p) => `${p.name} (${inr(p.runRate)}/month)`).join(', ')}.`,
    },
    {
      q: 'How are hackathon prizes counted?',
      a: `Only his share counts as earnings: ${inr(prizeMine)} of the ${inr(prizes)} won with his teams across ${HACKATHONS.length} hackathons. The whole prize is counted in total revenue.`,
    },
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personLd(sameAs),
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: 'TrustMRR · Veeshal D. Bodosa',
        description: DESCRIPTION,
        inLanguage: 'en-IN',
        dateModified: board.updated,
        about: { '@id': `${SITE}/#person` },
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'Earnings', item: url },
          ],
        },
        mainEntity: {
          '@type': 'ItemList',
          name: 'Revenue by source',
          numberOfItems: sources.length,
          itemListElement: sources.map((r, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: r.name,
            description: `${inr(r.revenue)} revenue, ${inr(r.earned)} of it earned by ${NAME}.`,
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  };
}

import type { Metadata } from 'next';
import '@/styles/css/v2.css';
import '@/styles/css/v2-sub.css';
import '@/styles/css/timelineStyles.css';
import '@/styles/css/work.css';
import '@/styles/css/earnings.css';
import '@/styles/css/rework.css';
import { ASSET_VERSION } from '@/lib/version';
import { EVENT_SLUG, TIMELINE_EXTRAS } from '@/lib/timeline';
import { timelineEntries } from '@/lib/timeline-data';
import { Inline, TimelineDialog, earnEventDialogs } from '../components/TimelineDialog';
import Scripts from '../Scripts';
import SubShell from '../components/SubShell';
import Earnings from '../components/Earnings';
import { getEarnings } from '@/lib/earnings';
import { HACKATHONS, myShare } from '@/lib/prizes';
import { NAME, SITE, personLd, socialLinks } from '@/lib/seo';
import { IITGTIC_TITLE, IITGTIC_SLUG } from '@/lib/timeline';
import type { TimelineEntry } from '@/lib/timeline-data';
import { WORK } from '@/lib/work';
import { sbAsset } from '@/lib/supabase';

// Always render with fresh Supabase data, so an edit shows on the next load.
export const dynamic = 'force-dynamic';

const DESCRIPTION =
  'The timeline of Veeshal D. Bodosa, a full-stack developer from Kokrajhar, Assam: a software development internship at IIT Guwahati Technology Incubation Centre and five hackathon podiums across Assam and Meghalaya, with the prize money and his share of each.';

export const metadata: Metadata = {
  title: 'Timeline: internship & hackathons · Veeshal D. Bodosa',
  description: DESCRIPTION,
  keywords: [
    'Veeshal D. Bodosa',
    'hackathon winner Assam',
    'IIT Guwahati Technology Incubation Centre internship',
    'IITG TIC',
    'OCTAVATE hackathon',
    'NEGC 2026',
    'Prajukti 2026',
    'CodeWar 7.0',
    'Ideathon',
    'Northeast India',
    'Kokrajhar',
  ],
  alternates: { canonical: 'https://veeshal.me/timeline' },
  // The share banner is app/timeline/opengraph-image.tsx, drawn from the same records.
  openGraph: {
    type: 'website',
    url: 'https://veeshal.me/timeline',
    siteName: 'Veeshal D. Bodosa',
    locale: 'en_IN',
    title: 'Glory logged: an IIT Guwahati internship and five hackathon podiums',
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Glory logged: an IIT Guwahati internship and five hackathon podiums',
    description: DESCRIPTION,
  },
};

export default async function Timeline() {
  const [board, items, sameAs] = await Promise.all([getEarnings(), timelineEntries(), socialLinks()]);
  const ld = timelineLd(items, sameAs, board.projects.find((p) => p.key === 'iitgtic.itsjeu.com')?.total ?? 0);
  const icons = Object.fromEntries(board.projects.map((p) => [p.key, WORK[p.key] ? sbAsset(WORK[p.key].icon) : null]));
  // Every card on this board opens its entry as a popup.
  const pop = earnEventDialogs(items);

  return (
    <>
      <SubShell active="timeline">
        <script
          type="application/ld+json"
          // For search and answer engines: the awards, each event, and plain answers.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
        />
        <div className="timeline-container">
          <div className="timeline-title">
            <div className="code-label">
              <span className="code-fn">console</span><span className="code-dot">.</span><span className="code-method">log</span><span className="code-paren">(</span><span className="code-var">currentLife</span><span className="code-paren">)</span>
            </div>
            <h1>Glory<br />Logged.</h1>
          </div>

          {/* What the internship and the hackathons earned: my share, and the whole. */}
          <Earnings board={board} icons={icons} dialogs={pop.dialogs} scope="timeline" />

          <div className="timeline-progress-wrapper" id="timelineProgressWrapper">
            <svg id="snakeSvg" className="snake-svg" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <path id="snakePathBase" className="snake-path-base" fill="none" stroke="#d1d1d1" strokeWidth="4" />
              <path id="snakePathFill" className="snake-path-fill" fill="none" stroke="#F9B646" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>

          <div className="timeline" id="timelineItems">
            {items.map((ev, ti) => {
              const side = ti % 2 === 0 ? 'left' : 'right';
              const imgs = ev.images;
              const extra = TIMELINE_EXTRAS[ev.title];
              return (
                <div id={EVENT_SLUG[ev.title]} className={`timeline-item ${side}` + (extra?.details ? ' has-details' : '')} data-images={JSON.stringify(imgs)} key={ti}>
                  <div className="timeline-content">
                    <div className="tag-row">
                      <span className="tag">{ev.tag}</span>
                      <span className="date">{ev.date_label}</span>
                    </div>
                    <h2>{ev.title}</h2>
                    <p>{ev.description}</p>
                    {extra?.details && (
                      <dl className="timeline-details">
                        {extra.details.map((d) => (
                          <div className={'timeline-detail' + (d.wide ? ' wide' : '')} key={d.label}>
                            <dt>{d.label}</dt>
                            <dd>
                              {d.value?.split('\n').map((line, li) => (
                                <span className="detail-main" key={li}><Inline text={line} /></span>
                              ))}
                              {d.sub && <span className="detail-sub">{d.sub}</span>}
                              {d.chips && (
                                <span className="detail-chips">
                                  {d.chips.map((c) => <span className="detail-chip" key={c}>{c}</span>)}
                                </span>
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {(extra?.links || extra?.pdf) && (
                      <div className="timeline-actions">
                        {extra.links?.map((l) => (
                          <a className="timeline-btn" href={l.href} target="_blank" rel="noopener noreferrer" key={l.href}>
                            {l.label} <span aria-hidden="true">&#8599;</span>
                          </a>
                        ))}
                        {extra.pdf && (
                          <a className="timeline-btn timeline-btn-dark pdf-open" href={extra.pdf.href} data-pdf={extra.pdf.href} data-title={extra.pdf.title} target="_blank" rel="noopener noreferrer">
                            {extra.pdf.label} <span aria-hidden="true">(PDF)</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="timeline-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>
                  </div>
                  <div className="timeline-image">
                    <div className={'img-slider' + (imgs.length < 2 ? ' single' : '')}>
                      {imgs.map((iu, ii) => (
                        <img src={iu} alt={ev.title} className={'slider-img' + (ii === 0 ? ' active' : '')} loading={ii === 0 ? 'lazy' : 'eager'} decoding="async" key={ii} />
                      ))}
                      <button className="slider-btn slider-prev" aria-label="Previous">&#8249;</button>
                      <button className="slider-btn slider-next" aria-label="Next">&#8250;</button>
                      <div className="slider-dots">
                        {imgs.map((_, ii) => (<span className={'dot' + (ii === 0 ? ' active' : '')} key={ii}></span>))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div id="timelineModal" className="timeline-modal">
          <div className="timeline-modal-content">
            <span className="close-modal">&times;</span>
            <button className="modal-arrow modal-prev" aria-label="Previous">&#8249;</button>
            <img id="timelinePopupImg" alt="Fullscreen Certificate" />
            <button className="modal-arrow modal-next" aria-label="Next">&#8250;</button>
            <div className="modal-dots" id="modalDots"></div>
          </div>
        </div>
        <div id="pdfModal" className="pdf-modal" role="dialog" aria-modal="true" aria-labelledby="pdfModalTitle">
          <div className="pdf-modal-content">
            <div className="pdf-modal-bar">
              <span id="pdfModalTitle" className="pdf-modal-title">Certificate</span>
              <a id="pdfModalOpen" className="pdf-modal-link" target="_blank" rel="noopener noreferrer">Open</a>
              <a id="pdfModalDownload" className="pdf-modal-link" download>Download</a>
              <button className="pdf-modal-close" aria-label="Close">&times;</button>
            </div>
            <iframe id="pdfModalFrame" title="Certificate PDF" className="pdf-modal-frame" />
          </div>
        </div>
      </SubShell>

      {pop.entries.map((e) => <TimelineDialog key={e.title} entry={e} onTimeline />)}

      <Scripts src={['/js/loader.js', '/js/subpage.js', '/js/timelineScript.js', '/js/workDialogs.js']} version={ASSET_VERSION} />
    </>
  );
}

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

/**
 * Structured data: Veeshal with his awards, every hackathon as an Event (with
 * the prize and his share), the internship, and FAQ answers that quote them.
 */
function timelineLd(items: TimelineEntry[], sameAs: string[], stipend: number) {
  const url = `${SITE}/timeline`;
  const byTitle = new Map(items.map((e) => [e.title, e]));
  const prizes = HACKATHONS.reduce((s, h) => s + h.prize, 0);
  const mine = HACKATHONS.reduce((s, h) => s + myShare(h), 0);
  const award = (h: (typeof HACKATHONS)[number]) => `${h.result}, ${h.name} (${h.place}, ${h.month.slice(0, 4)})`;
  const intern = byTitle.get(IITGTIC_TITLE);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { ...personLd(sameAs), award: HACKATHONS.map(award) },
      {
        '@type': 'CollectionPage',
        '@id': `${url}#page`,
        url,
        name: 'Timeline: internship & hackathons · Veeshal D. Bodosa',
        description: DESCRIPTION,
        inLanguage: 'en-IN',
        about: { '@id': `${SITE}/#person` },
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'Timeline', item: url },
          ],
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: HACKATHONS.length + (intern ? 1 : 0),
          itemListElement: [
            ...(intern
              ? [{
                  '@type': 'ListItem',
                  position: 1,
                  url: `${url}#${IITGTIC_SLUG}`,
                  name: intern.title,
                  description: `${intern.description} Software Development Intern, 13 July to October 2026; stipend ${inr(stipend)}.`,
                  image: intern.images[0],
                }]
              : []),
            ...HACKATHONS.map((h, i) => {
              const ev = byTitle.get(h.title);
              return {
                '@type': 'ListItem',
                position: i + 1 + (intern ? 1 : 0),
                url: `${url}#${h.slug}`,
                item: {
                  '@type': 'Event',
                  name: h.title,
                  startDate: h.month,
                  eventStatus: 'https://schema.org/EventScheduled',
                  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
                  location: { '@type': 'Place', name: h.place, address: { '@type': 'PostalAddress', addressRegion: h.place.includes('USTM') ? 'Meghalaya' : 'Assam', addressCountry: 'IN' } },
                  description: `${ev?.description ?? ''} ${NAME}: ${h.result}. Prize ${inr(h.prize)}${h.team > 1 ? `, team of ${h.team}, his share ${inr(myShare(h))}` : ', solo'}.`.trim(),
                  image: ev?.images[0],
                  performer: { '@id': `${SITE}/#person` },
                },
              };
            }),
          ],
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: [
          {
            q: `Which hackathons has ${NAME} won?`,
            a: HACKATHONS.map((h) => `${h.result} at ${h.title} (${h.month.slice(0, 4)})`).join('; ') + '.',
          },
          {
            q: `How much prize money has ${NAME} won at hackathons?`,
            a: `${inr(prizes)} in prizes with his teams across ${HACKATHONS.length} hackathons; his own share is ${inr(mine)}.`,
          },
          ...(intern
            ? [{
                q: `Where did ${NAME} intern?`,
                a: `At IIT Guwahati Technology Incubation Centre (IITG-TIC), as a Software Development Intern from 13 July to October 2026, in a two-intern team. He built the TIC admin console, its backend APIs and the Supabase database. The stipend was ${inr(stipend)}, his half of the ₹1,60,000 paid to the team.`,
              }]
            : []),
        ].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  };
}

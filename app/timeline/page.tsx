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
import { WORK } from '@/lib/work';
import { sbAsset } from '@/lib/supabase';

// Always render with fresh Supabase data, so an edit shows on the next load.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Timeline - Veeshal D. Bodosa',
  description:
    'Timeline - Veeshal D. Bodosa - A creative developer and video editor blending code and cinematics to craft immersive digital experiences.',
  alternates: { canonical: 'https://veeshal.me/timeline/' },
  openGraph: {
    type: 'website', url: 'https://veeshal.me/timeline/', title: 'Timeline - Veeshal D. Bodosa',
    description: 'Welcome to a visual journey that blends code & creativity, and every edit tells a story. Engineered with precision & crafted with passion.',
    images: ['https://veeshal.me/assets/vee-og.svg'],
  },
};

export default async function Timeline() {
  const [board, items] = await Promise.all([getEarnings(), timelineEntries()]);
  const icons = Object.fromEntries(board.projects.map((p) => [p.key, WORK[p.key] ? sbAsset(WORK[p.key].icon) : null]));
  // Every card on this board opens its entry as a popup.
  const pop = earnEventDialogs(items);

  return (
    <>
      <SubShell active="timeline">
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

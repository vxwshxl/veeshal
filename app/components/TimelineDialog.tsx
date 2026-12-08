import type { TimelineEntry } from '@/lib/timeline-data';
import { EARN_EVENT, EVENT_SLUG, TIMELINE_EXTRAS, eventDialogId } from '@/lib/timeline';

/**
 * A timeline entry as a popup: the photos, what happened, and the figures
 * (prize, team, my share; or the internship's role and stipend). The
 * hackathon and internship cards on the earnings boards open it, through the
 * same [data-work-open] + <dialog> pair the project popups use
 * (public/js/workDialogs.js), so it needs work.css and that script.
 */

/** Plain text with [label](url) links, opened in a new tab. */
export function Inline({ text, className = 'detail-link' }: { text: string; className?: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        return m ? (
          <a className={className} href={m[2]} target="_blank" rel="noopener noreferrer" key={i}>{m[1]}<span aria-hidden="true"> &#8599;</span></a>
        ) : (
          <span key={i}>{p}</span>
        );
      })}
    </>
  );
}

const Trophy = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
  </svg>
);

export function TimelineDialog({ entry, onTimeline = false }: { entry: TimelineEntry; onTimeline?: boolean }) {
  const id = eventDialogId(entry.title);
  const slug = EVENT_SLUG[entry.title];
  const extra = TIMELINE_EXTRAS[entry.title];
  const titleId = `${id}-title`;
  const anchor = slug ? `#${slug}` : '';

  return (
    <dialog id={id} className="work-dialog tl-dialog" aria-labelledby={titleId}>
      <div className="wd-sheet">
        <div className="wd-bar">
          <span className="wd-bar-name">
            <span className="wd-bar-icon"><Trophy /></span>
            <span className="wd-bar-text">{entry.title}</span>
          </span>
          {onTimeline ? (
            <a href={anchor || '#timelineItems'} className="btn-pill wd-primary" data-work-close="">
              show on timeline <span className="arr">→</span>
            </a>
          ) : (
            <a href={`/timeline${anchor}`} className="btn-pill wd-primary">
              open timeline <span className="arr">→</span>
            </a>
          )}
          <button type="button" className="wd-close" data-work-close="" aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        {entry.images.length ? (
          <div className="tl-gallery-wrap">
            <div className={'wd-media tl-gallery' + (entry.images.length > 1 ? ' is-many' : '')} tabIndex={0} aria-label={`${entry.images.length} photos`}>
              {/* Two to a frame; a photo opens full screen (workDialogs.js). */}
              {entry.images.map((src, i) => (
                <button key={src} type="button" className="tl-shot" data-tl-zoom={i} aria-label={`View photo ${i + 1} of ${entry.images.length} full screen`}>
                  <img src={src} alt={`${entry.title}, photo ${i + 1} of ${entry.images.length}`} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
            {entry.images.length > 1 ? (
              <div className="tl-gallery-nav">
                <button type="button" data-tl-step="-1" aria-label="Previous photo">&#8249;</button>
                <span className="tl-gallery-count" aria-live="polite">1 / {entry.images.length}</span>
                <button type="button" data-tl-step="1" aria-label="Next photo">&#8250;</button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="wd-body">
          <div className="wd-main">
            <div className="wd-head">
              <div className="wd-head-text">
                <p className="wd-kicker">{entry.tag} · {entry.date_label}</p>
                <h2 id={titleId} className="wd-title">{entry.title}</h2>
              </div>
            </div>

            <p className="wd-desc">{entry.description}</p>

            {extra?.details?.length ? (
              <dl className="wd-meta tl-meta">
                {extra.details.map((d) => (
                  <div key={d.label} className={d.wide ? 'wd-meta-wide' : undefined}>
                    <dt>{d.label}</dt>
                    <dd>
                      {d.value?.split('\n').map((line, li) => (
                        <span className="tl-main" key={li}><Inline text={line} className="tl-link" /></span>
                      ))}
                      {d.sub ? <span className="tl-sub">{d.sub}</span> : null}
                      {d.chips ? (
                        <ul className="wd-platforms">
                          {d.chips.map((c) => <li key={c}>{c}</li>)}
                        </ul>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {extra?.links?.length || extra?.pdf ? (
              <div className="tl-actions">
                {extra.links?.map((l) => (
                  <a key={l.href} className="btn-pill" href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label} <span className="arr">↗</span>
                  </a>
                ))}
                {extra.pdf ? (
                  <a className="btn-pill is-dark" href={extra.pdf.href} target="_blank" rel="noopener noreferrer">
                    {extra.pdf.label} <span className="arr">↗</span>
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </dialog>
  );
}

/**
 * The popups for the timeline entries that earned something, and the map the
 * earnings board needs to open them: card key -> dialog id. `skip` leaves keys out:
 * the home page and /trustmrr keep the internship's project popup.
 */
export function earnEventDialogs(entries: TimelineEntry[], skip: string[] = []) {
  const byTitle = new Map(entries.map((e) => [e.title, e]));
  const pairs = Object.entries(EARN_EVENT).filter(([key, title]) => !skip.includes(key) && byTitle.has(title));
  return {
    dialogs: Object.fromEntries(pairs.map(([key, title]) => [key, eventDialogId(title)])) as Record<string, string>,
    entries: pairs.map(([, title]) => byTitle.get(title)!),
  };
}

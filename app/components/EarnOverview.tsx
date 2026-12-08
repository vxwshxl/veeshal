import type { EarningsBoard, ProjectEarnings } from '@/lib/earnings';
import { inr } from '@/lib/og';

const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const month = (ym: string, names: string[]) => names[Number(ym.slice(5, 7)) - 1];
const year = (ym: string) => ym.slice(0, 4);

function period(p: ProjectEarnings): string | null {
  const { from, to } = p.period ?? {};
  if (!from) return null;
  if (p.group !== 'project') return `${month(from, LONG)} ${year(from)}`;
  if (to === null) return `${month(from, SHORT)} ${year(from)} – live`;
  if (!to || to === from) return `${month(from, SHORT)} ${year(from)}`;
  return year(from) === year(to)
    ? `${month(from, SHORT)}–${month(to, SHORT)} ${year(to)}`
    : `${month(from, SHORT)} ${year(from)} – ${month(to, SHORT)} ${year(to)}`;
}

/**
 * Home page: each project's earnings, each video's, and each hackathon prize, row by row.
 * No overall total or MRR headline here; those stay on /trustmrr.
 */
export default function EarnOverview({
  board,
  icons,
  dialogs = {},
}: {
  board: EarningsBoard;
  icons: Record<string, string | null>;
  /** Rows open the page's popup for the project when it has one (workDialogs.js). */
  dialogs?: Record<string, string>;
}) {
  const projects = board.projects.filter((p) => p.group === 'project');
  const videos = board.projects.filter((p) => p.group === 'video');
  const prizes = board.projects.filter((p) => p.group === 'hackathon');

  /** Projects: what I earned, with the monthly rate or the kind of payment under it.
   *  Hackathons: the whole prize, with the result and my share under it. */
  const figure = (p: ProjectEarnings) => (p.group === 'hackathon' ? (p.totalRevenue ?? p.total) : p.total);
  const note = (p: ProjectEarnings) => {
    if (p.group === 'hackathon') {
      const result = (p.result ?? 'prize').toLowerCase();
      return p.team && p.team > 1 ? `${result} · my share ${inr(p.total)}` : result;
    }
    if (p.kind === 'recurring') return p.runRate > 0 ? `${inr(p.runRate)}/mo` : 'recurring';
    return p.badge ?? 'one-time';
  };

  /** Every name carries when it happened. Hackathons and videos: the month
   *  ("Simang, December 2026"). Projects: the months they ran ("IIT Guwahati
   *  TIC, Jul–Oct 2026"), or since when for one still running ("FlopShop,
   *  Jun 2026 – live"). */
  const title = (p: ProjectEarnings) => {
    const when = period(p);
    return when ? `${p.name}, ${when}` : p.name;
  };

  const Row = ({ p }: { p: ProjectEarnings }) => {
    const icon = icons[p.key];
    const external = /^https?:/.test(p.url);
    const live = p.group !== 'hackathon' && p.kind === 'recurring';
    const body = (
      <>
        <span className="eo-mark" aria-hidden="true">
          {icon ? <img src={icon} alt="" width={28} height={28} loading="lazy" /> : <i />}
        </span>
        <span className="eo-text">
          <b>{title(p)}</b>
          <span>{p.group === 'hackathon' && p.result ? p.line.replace(`${p.result} · `, '') : p.line}</span>
        </span>
        <span className="eo-fig">
          <b>{inr(figure(p))}</b>
          <span className={`eo-tag${live ? ' is-live' : ''}`}>{note(p)}</span>
        </span>
      </>
    );
    return (
      <li>
        {dialogs[p.key] ? (
          <button type="button" className="eo-row" aria-haspopup="dialog" data-work-open={dialogs[p.key]}>
            {body}
          </button>
        ) : (
          <a className="eo-row" href={p.url} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
            {body}
          </a>
        )}
      </li>
    );
  };

  return (
    <div className="earn earn-home">
      <div className="earn-panel eo">
        <p className="earn-kicker">
          TrustMRR
          <span className="earn-live">
            <i />
            live
          </span>
        </p>
        <div className="eo-cols">
          <div>
            <h3 className="eo-head">
              projects <span>{projects.length}</span>
            </h3>
            <ul className="eo-list">
              {projects.map((p) => (
                <Row key={p.key} p={p} />
              ))}
            </ul>
          </div>
          <div>
            <h3 className="eo-head">
              hackathons <span>{prizes.length}</span>
            </h3>
            <ul className="eo-list">
              {prizes.map((p) => (
                <Row key={p.key} p={p} />
              ))}
            </ul>
          </div>
        </div>
        {/* Videos run the full width, side by side, under both columns. */}
        {videos.length ? (
          <div className="eo-videos">
            <h3 className="eo-head">
              videos <span>{videos.length}</span>
            </h3>
            <ul className="eo-list is-pair">
              {videos.map((p) => (
                <Row key={p.key} p={p} />
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}

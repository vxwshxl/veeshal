'use client';

import { useMemo, useState, type ReactNode } from 'react';
import type { EarningsBoard, ProjectEarnings } from '@/lib/earnings';
import { inScope, type Scope } from '@/lib/earnings-scope';

/**
 * What the work earns, from veeshal.me/api/earnings. Bars by month (recurring
 * income solid, one-off payments hatched, hackathon prizes in coral), then a
 * card per source, most earned first. `scope` picks the board:
 *   projects  the last 12 months of client work and products (/projects)
 *   timeline  the internship and hackathon prizes, since the first (/timeline)
 *   lifetime  everything since the first rupee (/earnings, home)
 * Lifetime and timeline lead with my earnings and show total revenue beside
 * it: a team's whole prize, FlopShop's sales, or what I was paid.
 */

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
const compact = (n: number) =>
  n >= 100_000 ? `₹${+(n / 100_000).toFixed(1)}L` : n >= 1000 ? `₹${+(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : `₹${Math.round(n)}`;
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Fixed names, not toLocaleDateString: Node and the browser disagree ("Sep" / "Sept").
const monthName = (key: string, style: 'short' | 'long' = 'short') => {
  const [y, m] = key.split('-').map(Number);
  return style === 'long' ? `${LONG[m - 1]} ${y}` : SHORT[m - 1];
};

/** Every month from `from` to `to`, inclusive (YYYY-MM). */
function monthsBetween(from: string, to: string): string[] {
  const out: string[] = [];
  let [y, m] = from.split('-').map(Number);
  const [ty, tm] = to.split('-').map(Number);
  while (y < ty || (y === ty && m <= tm)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return out;
}

const earning = (p: ProjectEarnings) => p.total > 0 || p.runRate > 0;

/** The months a board spans: the last year for projects, else since the first earning. */
function windowFor(board: EarningsBoard, scope: Scope, items: ProjectEarnings[]) {
  if (scope === 'projects') return board.window;
  const first = items.flatMap((p) => p.months.filter((m) => m.earned > 0).map((m) => m.month)).sort()[0];
  const last = board.window[board.window.length - 1];
  return first && first < last ? monthsBetween(first, last) : board.window;
}

export default function Earnings({
  board,
  icons,
  dialogs = {},
  scope = 'projects',
}: {
  board: EarningsBoard;
  icons: Record<string, string | null>;
  /** Project key -> the id of its details popup on this page. */
  dialogs?: Record<string, string>;
  scope?: Scope;
}) {
  const [pick, setPick] = useState<string>('all');
  // Like "show investments": hide one-off payments to see the monthly trend at its own scale.
  const [withOnce, setWithOnce] = useState(true);
  const paying = board.projects.filter((p) => inScope(scope, p) && earning(p));
  const shown = pick === 'all' ? paying : paying.filter((p) => p.key === pick);
  const window = useMemo(() => windowFor(board, scope, paying), [board, scope, paying]);

  const columns = useMemo(
    () =>
      window.map((month) => {
        const parts = shown
          .map((p) => ({ p, earned: p.months.find((m) => m.month === month)?.earned ?? 0 }))
          .filter((x) => x.earned > 0 && (withOnce || x.p.kind === 'recurring'));
        const recurring = parts.filter((x) => x.p.kind === 'recurring').reduce((s, x) => s + x.earned, 0);
        const once = parts.filter((x) => x.p.kind === 'one_time' && x.p.group === 'project').reduce((s, x) => s + x.earned, 0);
        const prize = parts.filter((x) => x.p.group === 'hackathon').reduce((s, x) => s + x.earned, 0);
        return { month, parts, recurring, once, prize, total: recurring + once + prize };
      }),
    [window, shown, withOnce]
  );
  const peak = Math.max(1, ...columns.map((c) => c.total));
  const inChart = columns.reduce((s, c) => s + c.total, 0);
  const rate = shown.reduce((s, p) => s + p.runRate, 0);
  const mine = shown.reduce((s, p) => s + p.total, 0);
  const revenue = shown.reduce((s, p) => s + (p.totalRevenue ?? p.total), 0);
  const has = { rec: paying.some((p) => p.kind === 'recurring'), once: paying.some((p) => p.kind === 'one_time' && p.group === 'project'), prize: paying.some((p) => p.group === 'hackathon') };
  const long = window.length > 14;
  const since = window[0];

  if (!paying.length) return null;

  return (
    <section className="earn" id="earnings" aria-label="Earnings">
      <div className="earn-panel">
        <div className="earn-head">
          {scope === 'projects' ? (
            <div>
              <p className="earn-kicker">earnings — live</p>
              <h2 className="earn-total">
                {inr(inChart)} <span>in 12 months</span>
              </h2>
              <p className="earn-sub">
                {rate > 0 ? <><b>{inr(rate)}</b>/mo recurring · </> : null}
                {inr(mine)} all time
              </p>
            </div>
          ) : (
            <div>
              <p className="earn-kicker">{scope === 'timeline' ? 'internship & hackathons — live' : 'lifetime earnings — live'}</p>
              <h2 className="earn-total">
                {inr(mine)} <span>my earnings since {monthName(since, 'long')}</span>
              </h2>
              <p className="earn-sub">
                <b>{inr(revenue)}</b> total revenue
                {rate > 0 ? <> · <b>{inr(rate)}</b>/mo recurring</> : null}
              </p>
            </div>
          )}
          <label className="earn-pick">
            <span className="sr-only">Project</span>
            <select value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="all">{scope === 'projects' ? `${paying.length} projects` : `All ${paying.length}`}</option>
              {paying.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="earn-chart" role="img" aria-label={`Earnings by month: ${columns.map((c) => `${monthName(c.month)} ${inr(c.total)}`).join(', ')}`}>
          <div className="earn-grid-lines" aria-hidden>
            <span data-v={compact(peak)} />
            <span data-v={compact(peak / 2)} />
            <span data-v="₹0" />
          </div>
          <div className="earn-bars" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
            {columns.map((c) => (
              <div key={c.month} className="earn-col" tabIndex={c.total ? 0 : -1}>
                <div className="earn-stack" style={{ height: `${(c.total / peak) * 100}%` }}>
                  {c.prize > 0 && <div className="earn-prize-bar" style={{ flexGrow: c.prize }} />}
                  {c.once > 0 && <div className="earn-once" style={{ flexGrow: c.once }} />}
                  {c.recurring > 0 && <div className="earn-rec" style={{ flexGrow: c.recurring }} />}
                </div>
                <span className="earn-x">{long ? (c.month.endsWith('-01') ? `'${c.month.slice(2, 4)}` : monthName(c.month).slice(0, 1)) : monthName(c.month)}</span>
                {c.total > 0 && (
                  <div className="earn-tip" role="tooltip">
                    <p className="earn-tip-h">{monthName(c.month, 'long')}</p>
                    {c.parts.map(({ p, earned }) => (
                      <p key={p.key} className="earn-tip-row">
                        <span>{p.name}</span>
                        <b>{inr(earned)}</b>
                      </p>
                    ))}
                    {c.parts.length > 1 && (
                      <p className="earn-tip-row earn-tip-sum">
                        <span>Total</span>
                        <b>{inr(c.total)}</b>
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="earn-legend">
          {has.rec ? <span><i className="earn-key-rec" /> Recurring</span> : null}
          {has.once ? <span><i className="earn-key-once" /> One-time</span> : null}
          {has.prize ? <span><i className="earn-key-prize" /> Hackathon prizes</span> : null}
          <label className="earn-toggle">
            <input type="checkbox" checked={withOnce} onChange={(e) => setWithOnce(e.target.checked)} /> Show one-time
          </label>
        </div>
      </div>

      <PayingProjects board={board} icons={icons} dialogs={dialogs} scope={scope} window={window} />
    </section>
  );
}

/**
 * The cards, most earned first, grouped: projects, then hackathon prizes.
 * On /projects they sit under the chart; the home page shows them on their own.
 */
export function PayingProjects({
  board,
  icons,
  moreHref,
  cardsOnly = false,
  dialogs = {},
  scope = 'projects',
  window,
}: {
  board: EarningsBoard;
  icons: Record<string, string | null>;
  /** Project key -> the id of its details popup; a card with one opens it. */
  dialogs?: Record<string, string>;
  /** When set: a summary line and a "view more" link on the right. */
  moreHref?: string;
  /** No top heading (the page puts its own above the cards). */
  cardsOnly?: boolean;
  scope?: Scope;
  /** The months the sparklines span; the board's own when left out. */
  window?: string[];
}) {
  const paying = board.projects.filter((p) => inScope(scope, p) && earning(p));
  if (!paying.length) return null;
  const span = window ?? windowFor(board, scope, paying);
  const projects = paying.filter((p) => p.group === 'project');
  const prizes = paying.filter((p) => p.group === 'hackathon');
  const groups =
    scope === 'projects'
      ? [{ title: 'Paying projects', items: projects }]
      : [
          { title: scope === 'timeline' ? 'Internship' : 'Projects', items: projects },
          { title: 'Hackathon prizes', items: prizes },
        ].filter((g) => g.items.length);
  const single = groups.length === 1;

  return (
    <>
      {groups.map((g, gi) => (
        <div key={g.title} className="earn-group">
          {cardsOnly && single ? null : (
            <div className={'earn-cards-head' + (moreHref && gi === 0 ? ' is-home' : '') + (gi > 0 ? ' is-sub' : '')}>
              <div>
                <h3>{g.title}</h3>
                {moreHref && gi === 0 ? (
                  <p className="earn-cards-sub">
                    <b>{inr(board.monthlyRate)}</b>/mo recurring · {inr(board.total)} earned so far
                  </p>
                ) : g.items[0]?.group === 'hackathon' ? (
                  <p className="earn-cards-sub">
                    My share <b>{inr(g.items.reduce((s, p) => s + p.total, 0))}</b> of {inr(g.items.reduce((s, p) => s + (p.totalRevenue ?? p.total), 0))} won with teams
                  </p>
                ) : null}
              </div>
              {moreHref && gi === 0 ? (
                <a className="btn-pill earn-more" href={moreHref}>
                  view more <span className="arr">→</span>
                </a>
              ) : (
                <span>{g.items.length}</span>
              )}
            </div>
          )}
          <div className="earn-cards">
            {g.items.map((p, i) =>
              p.group === 'hackathon' ? (
                <PrizeCard key={p.key} p={p} rank={i + 1} link={scope !== 'timeline'} />
              ) : (
                <Card key={p.key} p={p} icon={icons[p.key] ?? null} window={span} rank={i + 1} dialog={dialogs[p.key]} />
              )
            )}
          </div>
        </div>
      ))}
    </>
  );
}

const SHORT_MONTH = (key: string) => `${SHORT[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;

/** A hackathon prize: the placing, my share (what counts), the whole prize and the team. */
function PrizeCard({ p, rank, link }: { p: ProjectEarnings; rank: number; link: boolean }) {
  const won = p.months.find((m) => m.earned > 0)?.month;
  const body = (
    <>
      <div className="earn-card-top">
        <span className="earn-rank">{String(rank).padStart(2, '0')}</span>
        <h4>{p.name}</h4>
        <span className="earn-badge is-prize">{p.result}</span>
      </div>
      <p className="earn-line">
        {p.line.split(' · ').slice(1).join(' · ')}
        {won ? ` · ${SHORT_MONTH(won)}` : ''}
      </p>
      <dl className="earn-figs">
        <div>
          <dt>{p.labels.earned}</dt>
          <dd>{inr(p.total)}</dd>
        </div>
        {p.labels.revenue && p.totalRevenue != null ? (
          <div>
            <dt>{p.labels.revenue}</dt>
            <dd>{inr(p.totalRevenue)}</dd>
          </div>
        ) : null}
        <div>
          <dt>Team</dt>
          <dd>{(p.team ?? 1) > 1 ? `${p.team} people` : 'Solo'}</dd>
        </div>
      </dl>
    </>
  );
  return link ? (
    <a className="earn-card earn-prize" href="/timeline">
      {body}
    </a>
  ) : (
    <div className="earn-card earn-prize is-static">{body}</div>
  );
}

function Card({ p, icon, window, rank, dialog }: { p: ProjectEarnings; icon: string | null; window: string[]; rank: number; dialog?: string }) {
  const [at, setAt] = useState<number | null>(null);
  const rows = window.map((m) => p.months.find((x) => x.month === m) ?? { month: m, earned: 0 });
  const series = rows.map((r) => r.earned);
  const max = Math.max(1, ...series);
  const W = 300;
  const H = 64;
  const pts = series.map((v, i) => [(i / (series.length - 1)) * W, H - 4 - (v / max) * (H - 10)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  return (
    <CardShell url={p.url} dialog={dialog} name={p.name}>
      <div className="earn-card-top">
        <span className="earn-rank">{String(rank).padStart(2, '0')}</span>
        {icon ? <img className="earn-icon" src={icon} alt="" loading="lazy" /> : null}
        <h4>{p.name}</h4>
        <span className={'earn-badge' + (p.kind === 'one_time' ? ' is-once' : '')}>
          {p.kind === 'recurring' ? <>{inr(p.runRate)}/mo</> : <>{inr(p.total)} {p.badge ?? 'one-time'}</>}
        </span>
      </div>
      <p className="earn-line">{p.line}</p>
      <dl className="earn-figs">
        <div>
          <dt>{p.labels.earned}</dt>
          <dd>{inr(p.total)}</dd>
        </div>
        {p.labels.gross && p.totalGross != null ? (
          <div>
            <dt>{p.labels.gross}</dt>
            <dd>{inr(p.totalGross)}</dd>
          </div>
        ) : null}
        {p.labels.revenue && p.totalRevenue != null ? (
          <div>
            <dt>{p.labels.revenue}</dt>
            <dd>{inr(p.totalRevenue)}</dd>
          </div>
        ) : null}
        {!p.available ? (
          <div>
            <dt>Status</dt>
            <dd className="earn-off">feed offline</dd>
          </div>
        ) : null}
      </dl>
      {/* Hover (or touch) the graph: the nearest month's figures, at once. */}
      <div
        className="earn-spark-wrap"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const i = Math.round(((e.clientX - r.left) / r.width) * (series.length - 1));
          setAt(Math.min(series.length - 1, Math.max(0, i)));
        }}
        onPointerLeave={() => setAt(null)}
      >
        <svg className="earn-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
          <path d={`${line} L${W},${H} L0,${H} Z`} className="earn-spark-fill" />
          <path d={line} className="earn-spark-line" />
        </svg>
        {at !== null ? (
          <>
            <span className="earn-spark-guide" style={{ left: `${(at / (series.length - 1)) * 100}%` }} />
            <span className="earn-spark-dot" style={{ left: `${(at / (series.length - 1)) * 100}%`, top: `${(pts[at][1] / H) * 100}%` }} />
            <div
              className={'earn-spark-tip' + (at > series.length / 2 ? ' is-left' : '')}
              style={{ left: `${(at / (series.length - 1)) * 100}%` }}
              role="tooltip"
            >
              <p className="earn-tip-h">{monthName(rows[at].month, 'long')}</p>
              <p className="earn-tip-row">
                <span>{p.labels.earned}</span>
                <b>{inr(rows[at].earned)}</b>
              </p>
              {p.labels.gross && rows[at].gross != null ? (
                <p className="earn-tip-row">
                  <span>{p.labels.gross}</span>
                  <b>{inr(rows[at].gross ?? 0)}</b>
                </p>
              ) : null}
              {p.labels.revenue && rows[at].revenue != null ? (
                <p className="earn-tip-row">
                  <span>{p.labels.revenue}</span>
                  <b>{inr(rows[at].revenue ?? 0)}</b>
                </p>
              ) : null}
              {at > 0 && series[at - 1] > 0 && rows[at].earned > 0 ? (
                <p className="earn-tip-row earn-tip-sum">
                  <span>vs {monthName(rows[at - 1].month)}</span>
                  <b className={rows[at].earned >= series[at - 1] ? 'is-up' : 'is-down'}>
                    {rows[at].earned >= series[at - 1] ? '+' : '−'}
                    {Math.abs(Math.round(((rows[at].earned - series[at - 1]) / series[at - 1]) * 100))}%
                  </b>
                </p>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </CardShell>
  );
}

/**
 * A card opens the project's details popup when the page has one for it
 * (workDialogs.js listens for [data-work-open]); otherwise it links out.
 */
function CardShell({ url, dialog, name, children }: { url: string; dialog?: string; name: string; children: ReactNode }) {
  if (!dialog) {
    return (
      <a className="earn-card" href={url} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <div
      className="earn-card"
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-label={`${name}: details`}
      data-work-open={dialog}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          (e.currentTarget as HTMLElement).click();
        }
      }}
    >
      {children}
    </div>
  );
}

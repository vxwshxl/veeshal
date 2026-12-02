'use client';

import { useMemo, useState, type ReactNode } from 'react';
import type { EarningsBoard, ProjectEarnings } from '@/lib/earnings';

/**
 * What the projects earn: the last twelve months as bars (recurring income
 * solid, one-off payments hatched), then one card per paying project, most
 * earned first. Figures come from veeshal.me/api/earnings.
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

export default function Earnings({
  board,
  icons,
  dialogs = {},
}: {
  board: EarningsBoard;
  icons: Record<string, string | null>;
  /** Project key -> the id of its details popup on this page. */
  dialogs?: Record<string, string>;
}) {
  const [pick, setPick] = useState<string>('all');
  // Like "show investments": hide one-off payments to see the monthly trend at its own scale.
  const [withOnce, setWithOnce] = useState(true);
  const paying = board.projects.filter((p) => p.total > 0 || p.runRate > 0);
  const shown = pick === 'all' ? paying : paying.filter((p) => p.key === pick);

  const columns = useMemo(
    () =>
      board.window.map((month) => {
        const parts = shown
          .map((p) => ({ p, earned: p.months.find((m) => m.month === month)?.earned ?? 0 }))
          .filter((x) => x.earned > 0 && (withOnce || x.p.kind === 'recurring'));
        const recurring = parts.filter((x) => x.p.kind === 'recurring').reduce((s, x) => s + x.earned, 0);
        const once = parts.filter((x) => x.p.kind === 'one_time').reduce((s, x) => s + x.earned, 0);
        return { month, parts, recurring, once, total: recurring + once };
      }),
    [board.window, shown, withOnce]
  );
  const peak = Math.max(1, ...columns.map((c) => c.total));
  const total12 = columns.reduce((s, c) => s + c.total, 0);
  const rate = shown.reduce((s, p) => s + p.runRate, 0);

  if (!paying.length) return null;

  return (
    <section className="earn" id="earnings" aria-label="Earnings">
      <div className="earn-panel">
        <div className="earn-head">
          <div>
            <p className="earn-kicker">earnings — live</p>
            <h2 className="earn-total">
              {inr(total12)} <span>in 12 months</span>
            </h2>
            <p className="earn-sub">
              {rate > 0 ? <><b>{inr(rate)}</b>/mo recurring · </> : null}
              {inr(shown.reduce((s, p) => s + p.total, 0))} all time
            </p>
          </div>
          <label className="earn-pick">
            <span className="sr-only">Project</span>
            <select value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="all">{paying.length} projects</option>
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
          <div className="earn-bars">
            {columns.map((c) => (
              <div key={c.month} className="earn-col" tabIndex={c.total ? 0 : -1}>
                <div className="earn-stack" style={{ height: `${(c.total / peak) * 100}%` }}>
                  {c.once > 0 && <div className="earn-once" style={{ flexGrow: c.once }} />}
                  {c.recurring > 0 && <div className="earn-rec" style={{ flexGrow: c.recurring }} />}
                </div>
                <span className="earn-x">{monthName(c.month)}</span>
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
          <span><i className="earn-key-rec" /> Recurring</span>
          <span><i className="earn-key-once" /> One-time</span>
          <label className="earn-toggle">
            <input type="checkbox" checked={withOnce} onChange={(e) => setWithOnce(e.target.checked)} /> Show one-time
          </label>
        </div>
      </div>

      <PayingProjects board={board} icons={icons} dialogs={dialogs} />
    </section>
  );
}

/**
 * The paying projects as cards, most earned first. On /projects it sits under
 * the chart; the home page shows it on its own with a link to the full board.
 */
export function PayingProjects({
  board,
  icons,
  moreHref,
  cardsOnly = false,
  dialogs = {},
}: {
  board: EarningsBoard;
  icons: Record<string, string | null>;
  /** Project key -> the id of its details popup; a card with one opens it. */
  dialogs?: Record<string, string>;
  /** When set: a summary line and a "view more" link on the right. */
  moreHref?: string;
  /** Just the cards (the home page puts its own heading above them). */
  cardsOnly?: boolean;
}) {
  const paying = board.projects.filter((p) => p.total > 0 || p.runRate > 0);
  if (!paying.length) return null;
  return (
    <>
      {cardsOnly ? null : <div className={'earn-cards-head' + (moreHref ? ' is-home' : '')}>
        <div>
          <h3>Paying projects</h3>
          {moreHref ? (
            <p className="earn-cards-sub">
              <b>{inr(board.monthlyRate)}</b>/mo recurring · {inr(board.total)} earned so far
            </p>
          ) : null}
        </div>
        {moreHref ? (
          <a className="btn-pill earn-more" href={moreHref}>
            view more <span className="arr">→</span>
          </a>
        ) : (
          <span>{paying.length}</span>
        )}
      </div>}
      <div className="earn-cards">
        {paying.map((p, i) => (
          <Card key={p.key} p={p} icon={icons[p.key] ?? null} window={board.window} rank={i + 1} dialog={dialogs[p.key]} />
        ))}
      </div>
    </>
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
          {p.kind === 'recurring' ? <>{inr(p.runRate)}/mo</> : <>{inr(p.total)} one-time</>}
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

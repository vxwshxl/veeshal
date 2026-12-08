'use client';

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { EarningsBoard, ProjectEarnings } from '@/lib/earnings';
import { inScope, type Scope } from '@/lib/earnings-scope';

/**
 * What the work earns, from veeshal.me/api/earnings. Bars by month (recurring
 * income solid, one-off payments hatched, hackathon prizes in coral), then a
 * card per source, most earned first. `scope` picks the board:
 *   projects  the last 12 months of client work and products (/projects)
 *   timeline  the internship and hackathon prizes, since the first (/timeline)
 *   lifetime  everything since the first rupee (/trustmrr, home), with a
 *             Yearly view beside All time: the same month last year to this
 *             one, the way GitHub shows a year of contributions. A source
 *             with nothing in those months (the 2024 Ideathon) only shows
 *             under All time.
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

/** The next round step above n: 1, 2, 2.5, 5 or 10 times a power of ten. */
function niceCeil(n: number) {
  const pow = 10 ** Math.floor(Math.log10(n));
  return ([1, 2, 2.5, 5, 10].find((m) => m * pow >= n) ?? 10) * pow;
}

/** A one-off's badge says when it was paid; the amount is already in the card. */
const paidOn = (p: ProjectEarnings) => {
  const last = [...p.months].reverse().find((m) => m.earned > 0)?.month;
  return last ? `Paid ${SHORT[Number(last.slice(5)) - 1]} ${last.slice(0, 4)}` : 'One-time';
};

const earning = (p: ProjectEarnings) => p.total > 0 || p.runRate > 0;

type Range = 'year' | 'all';

/** A chart column: a month, or a break standing in for a long run of empty ones. */
type Slot = { kind: 'month'; i: number } | { kind: 'gap'; from: string; to: string; count: number };
/** Empty runs longer than this fold to three columns: first month, a break, last month. */
const GAP_FOLD = 4;

/** Columns for the chart, so a year with nothing in it doesn't stretch the bars thin. */
function foldEmpty(months: string[], totals: number[]): Slot[] {
  const out: Slot[] = [];
  let i = 0;
  while (i < months.length) {
    if (totals[i] > 0) {
      out.push({ kind: 'month', i: i++ });
      continue;
    }
    let j = i;
    while (j < months.length && !(totals[j] > 0)) j++;
    if (j - i > GAP_FOLD) {
      out.push({ kind: 'month', i }, { kind: 'gap', from: months[i + 1], to: months[j - 2], count: j - i - 2 }, { kind: 'month', i: j - 1 });
    } else {
      for (let k = i; k < j; k++) out.push({ kind: 'month', i: k });
    }
    i = j;
  }
  return out;
}

/**
 * A dropdown drawn by the page rather than the browser's own menu, so it
 * matches the panel. Focus stays on the button; the arrow keys move through
 * the options (aria-activedescendant), Enter or Space picks, Escape closes.
 */
function Dropdown<T extends string>({
  value,
  options,
  onChange,
  label,
  className = '',
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  /** What it picks, for screen readers ("Period"). */
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const selected = Math.max(0, options.findIndex((o) => o.value === value));

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  // Keep the highlighted option in view in a long list.
  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const show = () => {
    setActive(selected);
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === 'ArrowDown') setActive((i) => Math.min(last, i + 1));
    else if (e.key === 'ArrowUp') setActive((i) => Math.max(0, i - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(last);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
      if (e.key === 'Tab') return;
    } else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className={'earn-menu' + (open ? ' is-open' : '') + (className ? ` ${className}` : '')}>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        className="earn-menu-btn"
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        <span>{options[selected]?.label}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <ul ref={list} id={`${id}-list`} role="listbox" aria-label={label} className="earn-menu-list">
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === selected}
            className={i === active ? 'is-active' : undefined}
            onPointerMove={() => setActive(i)}
            onClick={() => choose(i)}
          >
            {o.label}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What a source brought in that month: the business's sales, a whole prize, or what I was paid. */
const revenueIn = (p: ProjectEarnings, month: string) => {
  const m = p.months.find((x) => x.month === month);
  return m ? m.revenue ?? m.earned : 0;
};

// One colour per source in the revenue view, on the ink panel; prizes keep coral.
const PALETTE = ['#F9B646', '#6fd39a', '#7aa8ff', '#c792ea', '#5fd0d0', '#f3a3c4', '#d9d3c0'];
const PRIZE_COLOR = '#ff5f6d';

/** The months a board spans: the last year for projects, else since the first earning. */
function windowFor(board: EarningsBoard, scope: Scope, items: ProjectEarnings[], range: Range = 'all') {
  if (scope === 'projects') return board.window;
  if (range === 'year') {
    // This month and the twelve before it: in March 2027, March 2026 to March 2027.
    const now = board.window[board.window.length - 1];
    return monthsBetween(`${Number(now.slice(0, 4)) - 1}${now.slice(4)}`, now);
  }
  const first = items.flatMap((p) => p.months.filter((m) => m.earned > 0).map((m) => m.month)).sort()[0];
  const last = board.window[board.window.length - 1];
  return first && first < last ? monthsBetween(first, last) : board.window;
}

export default function Earnings({
  board,
  icons,
  dialogs = {},
  scope = 'projects',
  className = '',
}: {
  board: EarningsBoard;
  icons: Record<string, string | null>;
  /** Project key -> the id of its details popup on this page. */
  dialogs?: Record<string, string>;
  scope?: Scope;
  className?: string;
}) {
  const [pick, setPick] = useState<string>('all');
  // What the bars count: my earnings, or the whole revenue split by where it came from.
  const [view, setView] = useState<'earned' | 'revenue'>('revenue');
  // Like "show investments": hide one-off payments to see the monthly trend at its own scale.
  const [withOnce, setWithOnce] = useState(true);
  // All time, or Yearly (this month and the twelve before); /projects is always its last year.
  const [range, setRange] = useState<Range>('all');
  const ranged = scope !== 'projects';
  const everyone = board.projects.filter((p) => inScope(scope, p) && earning(p));
  const window = useMemo(() => windowFor(board, scope, everyone, ranged ? range : 'all'), [board, scope, everyone, ranged, range]);
  const inWindow = useMemo(() => new Set(window), [window]);
  // The sources with something in the months shown: Yearly leaves out what came before it.
  const paying = everyone.filter((p) => p.runRate > 0 || p.months.some((m) => m.earned > 0 && inWindow.has(m.month)));
  const picked = paying.some((p) => p.key === pick) ? pick : 'all';
  const shown = picked === 'all' ? paying : paying.filter((p) => p.key === picked);

  const columns = useMemo(
    () =>
      window.map((month) => {
        const parts = shown
          .map((p) => ({ p, earned: p.months.find((m) => m.month === month)?.earned ?? 0 }))
          .filter((x) => x.earned > 0 && (withOnce || x.p.kind === 'recurring'));
        const recurring = parts.filter((x) => x.p.kind === 'recurring').reduce((s, x) => s + x.earned, 0);
        const once = parts.filter((x) => x.p.kind === 'one_time' && x.p.group !== 'hackathon').reduce((s, x) => s + x.earned, 0);
        const prize = parts.filter((x) => x.p.group === 'hackathon').reduce((s, x) => s + x.earned, 0);
        return { month, parts, recurring, once, prize, total: recurring + once + prize };
      }),
    [window, shown, withOnce]
  );
  // Revenue by source: each project alone, the hackathon prizes as one.
  const sources = useMemo(() => {
    const prizes = shown.filter((p) => p.group === 'hackathon');
    const groups = [
      ...shown.filter((p) => p.group !== 'hackathon').map((p) => ({ id: p.key, name: p.name, members: [p] })),
      ...(prizes.length ? [{ id: 'hackathons', name: prizes.length > 1 ? 'Hackathon prizes' : prizes[0].name, members: prizes }] : []),
    ]
      .map((g) => ({
        ...g,
        members: g.members.filter((p) => withOnce || p.kind === 'recurring'),
      }))
      .filter((g) => g.members.length)
      .map((g) => ({ ...g, total: window.reduce((s, m) => s + g.members.reduce((t, p) => t + revenueIn(p, m), 0), 0) }))
      .filter((g) => g.total > 0)
      .sort((a, b) => b.total - a.total);
    let next = 0;
    return groups.map((g) => ({ ...g, color: g.id === 'hackathons' ? PRIZE_COLOR : PALETTE[next++ % PALETTE.length] }));
  }, [shown, withOnce, window]);
  const revColumns = useMemo(
    () =>
      window.map((month, i) => {
        const parts = sources
          .map((src) => ({ src, value: src.members.reduce((t, p) => t + revenueIn(p, month), 0) }))
          .filter((x) => x.value > 0);
        return { month, parts, total: parts.reduce((s, x) => s + x.value, 0), mine: columns[i]?.total ?? 0 };
      }),
    [window, sources, columns]
  );
  const revTotal = sources.reduce((s, x) => s + x.total, 0);
  // My earnings by source, in the same groups and colours as the revenue split.
  const mySources = useMemo(() => {
    const color = new Map(sources.map((x) => [x.id, x.color]));
    return sources
      .map((g) => ({ ...g, total: g.members.reduce((s, p) => s + p.months.filter((m) => inWindow.has(m.month)).reduce((t, m) => t + m.earned, 0), 0) }))
      .filter((g) => g.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((g) => ({ ...g, color: color.get(g.id) ?? g.color }));
  }, [sources, inWindow]);
  const myTotal = mySources.reduce((s, x) => s + x.total, 0);
  const byRevenue = view === 'revenue';
  const totals = byRevenue ? revColumns.map((c) => c.total) : columns.map((c) => c.total);
  // The axis tops out at a round figure (₹90k, not ₹83k), so the gridlines read.
  const peak = niceCeil(Math.max(1, ...totals));
  const inChart = totals.reduce((s, v) => s + v, 0);
  const rate = shown.reduce((s, p) => s + p.runRate, 0);
  // My earnings and the revenue in the months shown (all of them, for All time).
  const mine = shown.reduce((s, p) => s + p.months.filter((m) => inWindow.has(m.month)).reduce((t, m) => t + m.earned, 0), 0);
  const revenue = shown.reduce((s, p) => s + window.reduce((t, m) => t + revenueIn(p, m), 0), 0);
  const allTime = shown.reduce((s, p) => s + p.total, 0);
  const hasRevenue = paying.some((p) => p.totalRevenue != null && p.totalRevenue !== p.total);
  const has = { rec: paying.some((p) => p.kind === 'recurring'), once: paying.some((p) => p.kind === 'one_time' && p.group !== 'hackathon'), prize: paying.some((p) => p.group === 'hackathon') };
  const slots = foldEmpty(window, totals);
  const long = slots.length > 14;
  const since = window[0];
  const mrrLead = scope === 'lifetime' && rate > 0;
  const earnedLabel =
    range === 'year'
      ? `my earnings, ${SHORT[Number(since.slice(5)) - 1]} ${since.slice(0, 4)} to ${SHORT[Number(window[window.length - 1].slice(5)) - 1]} ${window[window.length - 1].slice(0, 4)}`
      : `my earnings since ${monthName(since, 'long')}`;

  if (!paying.length) return null;

  return (
    <section className={'earn' + (className ? ` ${className}` : '')} id="earnings" aria-label="Earnings">
      <div className="earn-panel">
        <div className="earn-head">
          {/* The figure on its own line, what it is under it, then the smaller facts. */}
          <div className="earn-summary">
            <p className="earn-kicker">
              {scope === 'projects' ? 'Project earnings' : scope === 'timeline' ? 'Internship & hackathons' : 'TrustMRR'}
              <span className="earn-live"><i aria-hidden /> live</span>
            </p>
            {/* TrustMRR leads with the monthly recurring revenue; a one-off source
                (no MRR) falls back to what it earned. */}
            {mrrLead ? (
              <h2 className="earn-total">
                {inr(rate)}
                <span className="earn-total-unit">/mo</span>
              </h2>
            ) : (
              <h2 className="earn-total">{inr(scope === 'projects' ? inChart : mine)}</h2>
            )}
            <p className="earn-total-label">
              {mrrLead
                ? 'monthly recurring revenue (MRR)'
                : scope === 'projects'
                  ? byRevenue
                    ? 'revenue in the last 12 months'
                    : 'earned in the last 12 months'
                  : earnedLabel}
            </p>
            <p className="earn-sub">
              {scope === 'projects' ? (
                <>
                  {rate > 0 ? <span><b>{inr(rate)}</b>/mo recurring</span> : null}
                  <span><b>{inr(allTime)}</b> earned all time</span>
                </>
              ) : (
                <>
                  {mrrLead ? <span><b>{inr(mine)}</b> {earnedLabel}</span> : null}
                  <span><b>{inr(revenue)}</b> total revenue</span>
                  {!mrrLead && rate > 0 ? <span><b>{inr(rate)}</b>/mo recurring</span> : null}
                </>
              )}
            </p>
          </div>
          {/* Wide screens: two switches and the source menu. Phones: the switches
              become two half-width menus, the source menu a full line under them. */}
          <div className="earn-controls">
          {ranged ? (
            <>
              <div className="earn-view is-wide" role="group" aria-label="Period">
                <button type="button" aria-pressed={range === 'all'} onClick={() => setRange('all')}>All time</button>
                <button type="button" aria-pressed={range === 'year'} onClick={() => setRange('year')}>Yearly</button>
              </div>
              <Dropdown
                className="is-narrow"
                label="Period"
                value={range}
                onChange={setRange}
                options={[{ value: 'all', label: 'All time' }, { value: 'year', label: 'Yearly' }]}
              />
            </>
          ) : null}
          {hasRevenue ? (
            <>
              <div className="earn-view is-wide" role="group" aria-label="Show">
                <button type="button" aria-pressed={!byRevenue} onClick={() => setView('earned')}>My earnings</button>
                <button type="button" aria-pressed={byRevenue} onClick={() => setView('revenue')}>Total revenue</button>
              </div>
              <Dropdown
                className="is-narrow"
                label="Show"
                value={view}
                onChange={setView}
                options={[{ value: 'revenue', label: 'Total revenue' }, { value: 'earned', label: 'My earnings' }]}
              />
            </>
          ) : null}
          <Dropdown
            className="earn-pick"
            label={scope === 'projects' ? 'Project' : 'Source'}
            value={picked}
            onChange={setPick}
            options={[
              { value: 'all', label: scope === 'projects' ? `All ${paying.length} projects` : `All ${paying.length} sources` },
              ...paying.map((p) => ({ value: p.key, label: p.name })),
            ]}
          />
          </div>
        </div>

        <div
          className={'earn-chart' + (byRevenue ? ' is-revenue' : '')}
          role="img"
          aria-label={`${byRevenue ? 'Revenue' : 'Earnings'} by month: ${columns.map((c, i) => `${monthName(c.month)} ${inr(totals[i])}`).join(', ')}`}
        >
          <div className="earn-grid-lines" aria-hidden>
            <span data-v={compact(peak)} />
            <span data-v={compact(peak / 2)} />
            <span data-v="₹0" />
          </div>
          <div
            className="earn-bars"
            style={{ gridTemplateColumns: slots.map((s) => (s.kind === 'gap' ? 'minmax(0, 1.4fr)' : 'minmax(0, 1fr)')).join(' ') }}
          >
            {slots.map((slot, n) => {
              if (slot.kind === 'gap') {
                const span = `${monthName(slot.from, 'long')} to ${monthName(slot.to, 'long')}`;
                return (
                  <div key={`gap-${slot.from}`} className="earn-col earn-gap" title={`${span}: nothing earned`} aria-hidden>
                    <span className="earn-gap-mark" />
                    <span className="earn-x earn-gap-x">{slot.count}mo</span>
                  </div>
                );
              }
              const i = slot.i;
              const c = columns[i];
              const r = revColumns[i];
              const total = totals[i];
              return (
                <div key={c.month} className={'earn-col' + (n < slots.length / 3 ? ' is-early' : n >= (slots.length * 2) / 3 ? ' is-late' : '')} tabIndex={total ? 0 : -1}>
                  <div className="earn-stack" style={{ height: `${(total / peak) * 100}%` }}>
                    {byRevenue ? (
                      [...r.parts].reverse().map((x) => <div key={x.src.id} className="earn-seg" style={{ flexGrow: x.value, background: x.src.color }} />)
                    ) : (
                      <>
                        {c.prize > 0 && <div className="earn-prize-bar" style={{ flexGrow: c.prize }} />}
                        {c.once > 0 && <div className="earn-once" style={{ flexGrow: c.once }} />}
                        {c.recurring > 0 && <div className="earn-rec" style={{ flexGrow: c.recurring }} />}
                      </>
                    )}
                  </div>
                  <span className={'earn-x' + (long && !/-(01|04|07|10)$/.test(c.month) ? ' is-minor' : '')}>{long ? (c.month.endsWith('-01') ? `'${c.month.slice(2, 4)}` : monthName(c.month).slice(0, 1)) : monthName(c.month)}</span>
                  {total > 0 && (
                    <div className="earn-tip" role="tooltip">
                      <p className="earn-tip-h">{monthName(c.month, 'long')}</p>
                      {byRevenue ? (
                        <>
                          {r.parts.map((x) => (
                            <p key={x.src.id} className="earn-tip-row">
                              <span><i className="earn-dot" style={{ background: x.src.color }} />{x.src.name}</span>
                              <b>{inr(x.value)}</b>
                            </p>
                          ))}
                          <p className="earn-tip-row earn-tip-sum">
                            <span>Total revenue</span>
                            <b>{inr(r.total)}</b>
                          </p>
                          <p className="earn-tip-row earn-tip-mine">
                            <span>My earnings</span>
                            <b>{inr(r.mine)}</b>
                          </p>
                        </>
                      ) : (
                        <>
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
                          {hasRevenue && r.total > c.total ? (
                            <p className={'earn-tip-row earn-tip-mine' + (c.parts.length > 1 ? '' : ' earn-tip-sum')}>
                              <span>Revenue</span>
                              <b>{inr(r.total)}</b>
                            </p>
                          ) : null}
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {(() => {
          // Where it comes from: one bar split by source, then each source's share
          // (of the revenue, or of my earnings).
          const list = byRevenue ? sources : mySources;
          const sum = byRevenue ? revTotal : myTotal;
          return list.length ? (
            <div className="earn-share">
              <div className="earn-share-bar" aria-hidden>
                {list.map((x) => <span key={x.id} style={{ flexGrow: x.total, background: x.color }} />)}
              </div>
              <ul className="earn-share-list">
                {list.map((x) => (
                  <li key={x.id}>
                    <i style={{ background: x.color }} />
                    <span className="earn-share-name">{x.name}</span>
                    <b>{inr(x.total)}</b>
                    <span className="earn-share-pct">{sum ? Math.round((x.total / sum) * 100) || '<1' : 0}%</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null;
        })()}

        <div className="earn-legend">
          {byRevenue ? null : (
            <>
              {has.rec ? <span><i className="earn-key-rec" /> Recurring</span> : null}
              {has.once ? <span><i className="earn-key-once" /> One-time</span> : null}
              {has.prize ? <span><i className="earn-key-prize" /> Hackathon prizes</span> : null}
            </>
          )}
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
 * The cards, most earned first, grouped: projects, videos, then hackathon prizes.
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
  const videos = paying.filter((p) => p.group === 'video');
  const prizes = paying.filter((p) => p.group === 'hackathon');
  const groups = [
    { title: scope === 'projects' ? 'Paying projects' : scope === 'timeline' ? 'Internship' : 'Projects', items: projects },
    { title: 'Videos', items: videos },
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
                <PrizeCard key={p.key} p={p} icon={icons[p.key] ?? null} rank={i + 1} dialog={dialogs[p.key]} />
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
function PrizeCard({ p, icon, rank, dialog }: { p: ProjectEarnings; icon: string | null; rank: number; dialog?: string }) {
  const won = p.months.find((m) => m.earned > 0)?.month;
  const body = (
    <>
      <div className="earn-card-top">
        <span className="earn-rank">{String(rank).padStart(2, '0')}</span>
        {icon ? <img className="earn-icon" src={icon} alt="" loading="lazy" /> : null}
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
  return (
    <CardShell url={p.url} dialog={dialog} name={p.name} className="earn-prize" external={false}>
      {body}
    </CardShell>
  );
}

function Card({ p, icon, window, rank, dialog }: { p: ProjectEarnings; icon: string | null; window: string[]; rank: number; dialog?: string }) {
  const [at, setAt] = useState<number | null>(null);
  // A one-off is a single spike: its figure says it all, so only recurring income
  // gets a line, and the line starts at its first payment rather than the board's.
  const first = p.months.find((m) => m.earned > 0)?.month;
  const span = first ? window.filter((m) => m >= first) : window;
  const months = span.length >= 2 ? span : window.slice(-2);
  const rows = months.map((m) => p.months.find((x) => x.month === m) ?? { month: m, earned: 0 });
  const spark = p.kind === 'recurring' && rows.some((r) => r.earned > 0);
  const series = rows.map((r) => r.earned);
  const max = Math.max(1, ...series);
  const W = 300;
  const H = 64;
  const pts = series.map((v, i) => [(i / (series.length - 1)) * W, H - 4 - (v / max) * (H - 10)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  return (
    <CardShell url={p.url} dialog={dialog} name={p.name} className={spark ? '' : 'is-flat'}>
      <div className="earn-card-top">
        <span className="earn-rank">{String(rank).padStart(2, '0')}</span>
        {icon ? <img className="earn-icon" src={icon} alt="" loading="lazy" /> : null}
        <h4>{p.name}</h4>
        <span className={'earn-badge' + (p.kind === 'one_time' ? ' is-once' : '')}>
          {p.kind === 'recurring' ? <>{inr(p.runRate)}/mo</> : paidOn(p)}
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
      {spark ? (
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
      ) : null}
    </CardShell>
  );
}

/**
 * A card opens the project's details popup when the page has one for it
 * (workDialogs.js listens for [data-work-open]); otherwise it links out.
 */
function CardShell({
  url,
  dialog,
  name,
  children,
  className = '',
  external = true,
}: {
  url: string;
  dialog?: string;
  name: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
}) {
  const cls = 'earn-card' + (className ? ` ${className}` : '');
  if (!dialog) {
    return (
      <a className={cls} href={url} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {children}
      </a>
    );
  }
  return (
    <div
      className={cls}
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

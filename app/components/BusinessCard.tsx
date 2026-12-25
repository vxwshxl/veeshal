'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Two visiting cards, in 3D and in the hand. They turn slowly by themselves, always on opposite
 * faces, so the front and the back are both on show. Hold or drag either and the pair stops; let
 * go and it keeps the throw, and its partner swings round to the other face. Tap turns both over;
 * "take them apart" lifts the layers off the cards.
 *
 * The layers are transparent sheets of the real print artwork, made in the bodookhrang repo
 * (`pnpm card:files ../veeshal/public/assets/card`). All CSS 3D, no library: one rAF loop
 * writes the angles as custom properties and sleeps when the cards are at rest or off screen.
 */

const DESIGNS = [
  { id: 'night', name: 'Night', swatch: '#0a0a0a', edge: '#262626' },
  { id: 'paper', name: 'Paper', swatch: '#fdfbf6', edge: '#d9d2c0' },
  { id: 'gold', name: 'Gold', swatch: '#ffc700', edge: '#a87f00' },
] as const;
type Design = (typeof DESIGNS)[number];

/** Each sheet's height off the card, in % of the card's width: at rest, then taken apart. The
 *  words stay low, so they never drift past the card's edge onto a page of their own colour. */
const FRONT = [
  ['window', 1.2, 14],
  ['text', 0.6, 5],
  ['phone', 2.6, 25],
  ['chips', 3.6, 33],
  ['cursors', 5, 41],
] as const;
const BACK = [
  ['text', 0.6, 4],
  ['code', 2.4, 26],
] as const;

/** The card's thickness, as stacked slices between the two faces. */
const SLICES = 7;

/** How the cards sit when nothing moves them: `x` tips the top away, `y` is a little off square. */
const REST = { x: 8, y: -16 };
const APART_X = 16;
/** px of pointer travel → degrees. */
const TURN = 0.42;
/** A tap: under this many px and ms. Longer is a hold, which only stops the cards. */
const TAP_PX = 6;
const TAP_MS = 300;
/** After a hand lets go, how long the cards wait before they turn again. */
const WAIT = 2200;

/** Degrees a second at angle `p`: it lingers on a face and hurries past the edge; ~10 s a side. */
const speed = (p: number) => 26 * (1 - 0.72 * Math.cos((2 * p * Math.PI) / 180));

const newCard = (i: number) => ({ x: 24, y: REST.y + i * 180 - 150, vx: 0, vy: 0, hx: 0, hy: 0 });

export default function BusinessCard({ version }: { version: string }) {
  const [design, setDesign] = useState<Design>(DESIGNS[0]);
  const [apart, setApart] = useState(false);
  const [paused, setPaused] = useState(false);
  const [near, setNear] = useState(false);
  const [dealt, setDealt] = useState(false);

  const pair = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const wake = useRef<() => void>(() => {});
  // The pair's own state, kept out of React: it changes every frame. `p` is the angle the first
  // card is heading for; the second is always half a turn from it.
  const m = useRef({ cards: [newCard(0), newCard(1)], p: REST.y as number, x: REST.x as number, held: -1, from: 0, paused: false, seen: false });

  /** Rest on the face nearest `angle`, then carry on turning after a moment. */
  const settle = useCallback((angle: number) => {
    const s = m.current;
    s.p = REST.y + 180 * Math.round((angle - REST.y) / 180);
    s.from = performance.now() + WAIT;
    wake.current();
  }, []);
  const flip = useCallback(() => settle(m.current.p + 180), [settle]);

  const toggleApart = () => {
    m.current.x = apart ? REST.x : APART_X;
    setApart(!apart);
    wake.current();
  };
  const togglePaused = () => {
    m.current.paused = !paused;
    if (paused) m.current.from = 0;
    else settle(m.current.p);
    setPaused(!paused);
    wake.current();
  };

  useEffect(() => {
    const box = pair.current!;
    const s = m.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let last = 0;

    const draw = () => s.cards.forEach((c, i) => {
      const el = els.current[i];
      if (!el) return;
      el.style.setProperty('--rx', `${c.x.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${c.y.toFixed(2)}deg`);
      // Where the light falls: it slides across the face as the card turns.
      const a = ((((c.y + 90) % 180) + 180) % 180) - 90;
      el.style.setProperty('--shine', `${(50 + a * 1.1).toFixed(1)}%`);
      el.parentElement!.style.setProperty('--cast', Math.abs(Math.cos((c.y * Math.PI) / 180)).toFixed(3));
    });
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const turning = !s.paused && !still.matches;
      if (turning && s.held < 0 && now > s.from) s.p += speed(s.p) * dt;
      let busy = turning || s.held >= 0;
      s.cards.forEach((c, i) => {
        if (s.held === i) return;
        const gx = s.x + c.hx;
        const gy = s.p + i * 180 + c.hy;
        if (still.matches) {
          c.x = gx; c.y = gy; c.vx = c.vy = 0;
          return;
        }
        // A soft spring, a little under critical, so a flip lands with some weight. The second
        // card's is softer: it follows a beat behind.
        c.vx += (70 * (gx - c.x) - 12 * c.vx) * dt;
        c.vy += ((i ? 28 : 46) * (gy - c.y) - (i ? 7.6 : 9.5) * c.vy) * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (Math.abs(gx - c.x) + Math.abs(gy - c.y) > 0.02 || Math.abs(c.vx) + Math.abs(c.vy) > 0.05) busy = true;
      });
      draw();
      raf = busy ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      if (raf || !s.seen) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    draw();

    // The artwork loads a screen early; the cards are dealt when they are really on screen.
    const load = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: '900px' });
    const see = new IntersectionObserver(([e]) => {
      s.seen = !!e?.isIntersecting;
      if (s.seen) {
        setDealt((d) => { if (!d) s.from = performance.now() + WAIT; return true; });
        wake.current();
      } else { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: 0.2 });
    load.observe(box);
    see.observe(box);

    return () => { load.disconnect(); see.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  // Holding and dragging. `touch-action: pan-y` leaves vertical swipes to the page.
  const grab = useRef({ px: 0, py: 0, t: 0, t0: 0, far: 0 });
  const down = (i: number) => (e: React.PointerEvent) => {
    const s = m.current;
    if (e.button !== 0 || s.held >= 0) return;
    const now = performance.now();
    grab.current = { px: e.clientX, py: e.clientY, t: now, t0: now, far: 0 };
    s.held = i;
    const c = s.cards[i];
    c.vx = c.vy = c.hx = c.hy = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    wake.current();
  };
  const move = (i: number) => (e: React.PointerEvent) => {
    const s = m.current;
    const c = s.cards[i];
    if (s.held !== i) {
      // Only a mouse hovers: the card leans towards it.
      if (e.pointerType !== 'mouse' || s.held >= 0) return;
      const r = e.currentTarget.getBoundingClientRect();
      c.hy = ((e.clientX - r.left) / r.width - 0.5) * 22;
      c.hx = -((e.clientY - r.top) / r.height - 0.5) * 16;
      wake.current();
      return;
    }
    const g = grab.current;
    const now = performance.now();
    const dt = Math.max((now - g.t) / 1000, 0.004);
    const dx = (e.clientX - g.px) * TURN;
    const dy = -(e.clientY - g.py) * TURN * 0.7;
    g.far += Math.abs(e.clientX - g.px) + Math.abs(e.clientY - g.py);
    c.y += dx;
    c.x = Math.max(-55, Math.min(55, c.x + dy));
    c.vy = c.vy * 0.6 + (dx / dt) * 0.4;
    c.vx = c.vx * 0.6 + (dy / dt) * 0.4;
    Object.assign(g, { px: e.clientX, py: e.clientY, t: now });
  };
  const up = (i: number) => (e: React.PointerEvent) => {
    const s = m.current;
    if (s.held !== i) return;
    s.held = -1;
    const g = grab.current;
    const c = s.cards[i];
    const now = performance.now();
    if (e.type === 'pointerup' && g.far < TAP_PX && now - g.t0 < TAP_MS) return flip();
    if (now - g.t > 80) c.vx = c.vy = 0;
    // It lands on the side the throw was heading for, and its partner on the other.
    c.vy = Math.max(-1400, Math.min(1400, c.vy));
    settle(c.y + c.vy * 0.28 - i * 180);
  };
  const leave = (i: number) => () => {
    const c = m.current.cards[i];
    c.hx = c.hy = 0;
    wake.current();
  };

  const src = (side: string, layer: string) => `/assets/card/${design.id}-${side}-${layer}.webp?v=${version}`;
  const sheet = (side: 'front' | 'back', layer: string, flat: number, lifted: number) => (
    <img
      key={layer}
      className="bc-sheet"
      src={src(side, layer)}
      alt=""
      draggable={false}
      style={{ '--z': apart ? lifted : flat } as React.CSSProperties}
    />
  );

  return (
    <div className="bc">
      <div ref={pair} className={'bc-pair' + (dealt ? ' is-dealt' : '')}>
        {[0, 1].map((i) => (
          <div
            key={i}
            className="bc-stage"
            onPointerDown={down(i)}
            onPointerMove={move(i)}
            onPointerUp={up(i)}
            onPointerCancel={up(i)}
            onPointerLeave={leave(i)}
          >
            <div className="bc-shadow" aria-hidden="true" />
            <div
              ref={(el) => { els.current[i] = el; }}
              className="bc-card"
              {...(i === 0
                ? { role: 'img', 'aria-label': 'Visiting card. Front: Veeshal D. Bodosa, CTO and Product R&D Lead, Bodo Okhrang Tech Private Limited, +91 70994 34612. Back: work@veeshal.me, veeshal.me, bodookhrang.com.' }
                : { 'aria-hidden': true })}
              style={{ '--edge': design.edge } as React.CSSProperties}
            >
              {Array.from({ length: SLICES }, (_, n) => (
                <span key={n} className="bc-slice" style={{ '--i': n / (SLICES - 1) - 0.5 } as React.CSSProperties} />
              ))}
              <div className="bc-face">
                {near && <img className="bc-base" src={src('front', 'base')} alt="" draggable={false} />}
                <span className="bc-shine" />
                {near && FRONT.map(([l, a, b]) => sheet('front', l, a, b))}
              </div>
              <div className="bc-face bc-back">
                {near && <img className="bc-base" src={src('back', 'base')} alt="" draggable={false} />}
                <span className="bc-shine" />
                {near && BACK.map(([l, a, b]) => sheet('back', l, a, b))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bc-bar">
        <div className="bc-swatches" role="group" aria-label="Card colour">
          {DESIGNS.map((d) => (
            <button key={d.id} type="button" aria-pressed={d.id === design.id} onClick={() => setDesign(d)}>
              <i style={{ background: d.swatch }} />
              {d.name}
            </button>
          ))}
          <button type="button" className="bc-pause" aria-label={paused ? 'Let the cards turn' : 'Stop the cards turning'} onClick={togglePaused}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {paused ? <path d="M7 4l13 8-13 8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
            </svg>
          </button>
        </div>
        <div className="bc-actions">
          <button type="button" className="btn-pill" onClick={flip}>turn them over</button>
          <button type="button" className="btn-pill" aria-pressed={apart} onClick={toggleApart}>
            {apart ? 'put them back' : 'take them apart'}
          </button>
          <a className="btn-pill bc-save" href="https://bodookhrang.com/ar/veeshal-night/contact.vcf">save my contact</a>
        </div>
      </div>
    </div>
  );
}

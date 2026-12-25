'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * The visiting card, in 3D and in the hand: drag to spin it (it keeps the throw), tap to turn
 * it over, "take it apart" to lift its layers off the card.
 *
 * The layers are transparent sheets of the real print artwork, made in the bodookhrang repo
 * (`pnpm card:files ../veeshal/public/assets/card`). All CSS 3D, no library: one rAF loop
 * writes the angles as custom properties and sleeps when the card is at rest or off screen.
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

const REST = { x: 8, y: -20 };
const APART = { x: 16, y: -38 };
/** px of pointer travel → degrees. */
const TURN = 0.42;
const TAP = 6;

export default function BusinessCard({ version }: { version: string }) {
  const [design, setDesign] = useState<Design>(DESIGNS[0]);
  const [apart, setApart] = useState(false);
  const [back, setBack] = useState(false);
  const [near, setNear] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  // The card's own state, kept out of React: it changes every frame.
  const m = useRef({ x: 24, y: -200, vx: 0, vy: 0, tx: REST.x, ty: REST.y, hx: 0, hy: 0, drag: false, seen: false });

  /** Settle on a side: the nearest turn from where the card is, so it never unwinds. */
  const settle = useCallback((toBack: boolean, isApart: boolean, from = m.current.y) => {
    const s = m.current;
    const rest = isApart ? APART : REST;
    const base = (toBack ? 180 : 0) + rest.y;
    s.tx = rest.x;
    s.ty = base + 360 * Math.round((from - base) / 360);
    wake.current();
  }, []);

  const flip = useCallback(() => {
    // Always onwards, half a turn, whichever way it faces.
    settle(!back, apart, m.current.ty + 180);
    setBack(!back);
  }, [apart, back, settle]);

  const toggleApart = () => {
    settle(back, !apart);
    setApart(!apart);
  };

  useEffect(() => {
    const el = card.current!;
    const box = stage.current!;
    const s = m.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let last = 0;

    const draw = () => {
      el.style.setProperty('--rx', `${s.x.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${s.y.toFixed(2)}deg`);
      // Where the light falls: it slides across the face as the card turns.
      const a = ((s.y % 180) + 270) % 180 - 90;
      el.style.setProperty('--shine', `${(50 + a * 1.1).toFixed(1)}%`);
      box.style.setProperty('--cast', Math.abs(Math.cos((s.y * Math.PI) / 180)).toFixed(3));
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (!s.drag) {
        const gx = s.tx + s.hx;
        const gy = s.ty + s.hy;
        if (still.matches) {
          s.x = gx; s.y = gy; s.vx = s.vy = 0;
        } else {
          // A soft spring, a little under critical, so a flip lands with some weight.
          s.vx += (70 * (gx - s.x) - 12 * s.vx) * dt;
          s.vy += (46 * (gy - s.y) - 9.5 * s.vy) * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }
        draw();
        if (Math.abs(gx - s.x) + Math.abs(gy - s.y) < 0.02 && Math.abs(s.vx) + Math.abs(s.vy) < 0.05) {
          raf = 0;
          return;
        }
      } else draw();
      raf = requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (raf || !s.seen) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    draw();

    // The artwork loads a screen early; the card spins in when it is really on screen.
    const load = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: '900px' });
    const see = new IntersectionObserver(([e]) => {
      s.seen = !!e?.isIntersecting;
      if (s.seen) wake.current();
      else { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: 0.25 });
    load.observe(box);
    see.observe(box);

    return () => { load.disconnect(); see.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  // Dragging. `touch-action: pan-y` leaves vertical swipes to the page.
  const grab = useRef({ px: 0, py: 0, t: 0, far: 0 });
  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = m.current;
    grab.current = { px: e.clientX, py: e.clientY, t: performance.now(), far: 0 };
    s.drag = true;
    s.vx = s.vy = s.hx = s.hy = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    wake.current();
  };
  const move = (e: React.PointerEvent) => {
    const s = m.current;
    if (!s.drag) {
      // Only a mouse hovers: the card leans towards it.
      if (e.pointerType !== 'mouse') return;
      const r = e.currentTarget.getBoundingClientRect();
      s.hy = ((e.clientX - r.left) / r.width - 0.5) * 22;
      s.hx = -((e.clientY - r.top) / r.height - 0.5) * 16;
      wake.current();
      return;
    }
    const g = grab.current;
    const now = performance.now();
    const dt = Math.max((now - g.t) / 1000, 0.004);
    const dx = (e.clientX - g.px) * TURN;
    const dy = -(e.clientY - g.py) * TURN * 0.7;
    g.far += Math.abs(e.clientX - g.px) + Math.abs(e.clientY - g.py);
    s.y += dx;
    s.x = Math.max(-55, Math.min(55, s.x + dy));
    s.vy = s.vy * 0.6 + (dx / dt) * 0.4;
    s.vx = s.vx * 0.6 + (dy / dt) * 0.4;
    Object.assign(g, { px: e.clientX, py: e.clientY, t: now });
  };
  const up = (e: React.PointerEvent) => {
    const s = m.current;
    if (!s.drag) return;
    s.drag = false;
    if (e.type === 'pointerup' && grab.current.far < TAP) return flip();
    if (performance.now() - grab.current.t > 80) s.vx = s.vy = 0;
    // It lands on the side the throw was heading for.
    s.vy = Math.max(-1400, Math.min(1400, s.vy));
    const heading = s.y + s.vy * 0.28;
    const toBack = Math.cos((heading * Math.PI) / 180) < 0;
    setBack(toBack);
    settle(toBack, apart, heading);
  };
  const leave = () => {
    m.current.hx = m.current.hy = 0;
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
      style={{ '--z': apart && (side === 'back') === back ? lifted : flat } as React.CSSProperties}
    />
  );

  return (
    <div className="bc">
      <div
        ref={stage}
        className="bc-stage"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={leave}
      >
        <div className="bc-shadow" aria-hidden="true" />
        <div
          ref={card}
          className="bc-card"
          role="img"
          aria-label="Visiting card. Front: Veeshal D. Bodosa, CTO and Product R&D Lead, Bodo Okhrang Tech Private Limited, +91 70994 34612. Back: work@veeshal.me, veeshal.me, bodookhrang.com."
          style={{ '--edge': design.edge } as React.CSSProperties}
        >
          {Array.from({ length: SLICES }, (_, i) => (
            <span key={i} className="bc-slice" style={{ '--i': i / (SLICES - 1) - 0.5 } as React.CSSProperties} />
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

      <div className="bc-bar">
        <div className="bc-swatches" role="group" aria-label="Card colour">
          {DESIGNS.map((d) => (
            <button key={d.id} type="button" aria-pressed={d.id === design.id} onClick={() => setDesign(d)}>
              <i style={{ background: d.swatch }} />
              {d.name}
            </button>
          ))}
        </div>
        <div className="bc-actions">
          <button type="button" className="btn-pill" onClick={flip}>turn it over</button>
          <button type="button" className="btn-pill" aria-pressed={apart} onClick={toggleApart}>
            {apart ? 'put it back' : 'take it apart'}
          </button>
          <a className="btn-pill bc-save" href="https://bodookhrang.com/ar/veeshal-night/contact.vcf">save my contact</a>
        </div>
      </div>
    </div>
  );
}

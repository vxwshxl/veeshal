'use client';

import { useState } from 'react';

/** A row of the site's toggle pills (`pill-btn` or `filter-btn`), one active at a time, for /components. */
export default function KitToggles({ kind, items }: { kind: 'pill-btn' | 'filter-btn'; items: { label: string; n?: number }[] }) {
  const [on, setOn] = useState(0);
  return (
    <>
      {items.map((it, i) => (
        <button key={it.label} type="button" className={kind + (i === on ? ' active' : '')} aria-pressed={i === on} onClick={() => setOn(i)}>
          {it.label}
          {it.n != null ? <> <span className="n">{it.n}</span></> : null}
        </button>
      ))}
    </>
  );
}

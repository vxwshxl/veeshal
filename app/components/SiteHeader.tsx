'use client';

import { useEffect, useState } from 'react';

/**
 * The site header. On wide screens the links sit in one row; below 1024px they
 * fold behind a menu button into a panel of equal-width tiles, two to a row,
 * so the first screen goes to the content instead of two rows of links.
 * `base` is the site root and `active` lights a tab. On the home page the
 * section links are plain #anchors, which v2.js lights as you scroll.
 */
export default function SiteHeader({ active = '', base = '/' }: { active?: string; base?: string }) {
  const root = base;
  const home = active === 'home';
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const section = (id: string) => (home ? `#${id}` : `${root}#${id}`);
  const links: { href: string; label: string; key?: string }[] = [
    { href: home ? '#home' : root, label: 'Home', key: 'home' },
    { href: section('intro'), label: 'Intro' },
    { href: `${root}projects`, label: 'Projects', key: 'projects' },
    { href: `${root}timeline`, label: 'Timeline', key: 'timeline' },
    { href: `${root}chaicode`, label: 'ChaiCode', key: 'chaicode' },
    { href: `${root}blogs`, label: 'Blogs', key: 'blogs' },
    { href: section('contact'), label: 'Contact' },
    { href: section('about'), label: 'About' },
  ];

  return (
    <header className={'site-header' + (open ? ' is-open' : '')}>
      <a className="brand" href={root}><img src={`${root}assets/logo.svg`} alt="vee logo" /></a>
      <nav id="site-nav" aria-label="Main">
        <ul>
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} className={l.key && active === l.key ? 'active' : undefined} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="header-end">
        <div className="header-flag"><img src={`${root}assets/india.svg`} alt="Made in India" /></div>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-btn-icon" aria-hidden="true"><i /><i /></span>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
    </header>
  );
}

/**
 * The site header: the logo, the links as plain text, the flag. No menu
 * button; on small screens v2.css wraps the links under the logo.
 * `base` is the site root and `active` lights a tab. On the home page the
 * section links are plain #anchors, which v2.js lights as you scroll.
 */
export default function SiteHeader({ active = '', base = '/' }: { active?: string; base?: string }) {
  const root = base;
  const home = active === 'home';
  const section = (id: string) => (home ? `#${id}` : `${root}#${id}`);
  const links: { href: string; label: string; key?: string }[] = [
    { href: home ? '#home' : root, label: 'Home', key: 'home' },
    { href: section('intro'), label: 'Intro' },
    { href: `${root}projects`, label: 'Projects', key: 'projects' },
    { href: `${root}timeline`, label: 'Timeline', key: 'timeline' },
    { href: `${root}earnings`, label: 'Earnings', key: 'earnings' },
    { href: `${root}blogs`, label: 'Blogs', key: 'blogs' },
    { href: section('contact'), label: 'Contact' },
    { href: section('about'), label: 'About' },
  ];

  return (
    <header className="site-header">
      <a className="brand" href={root}><img src={`${root}assets/logo.svg`} alt="vee logo" /></a>
      <nav aria-label="Main">
        <ul>
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} className={l.key && active === l.key && !home ? 'active' : undefined}>{l.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="header-flag"><img src={`${root}assets/india.svg`} alt="Made in India" /></div>
    </header>
  );
}

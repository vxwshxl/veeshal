import type { ReactNode } from 'react';

/**
 * The footer every page ends with: the logo and the menu on top, the line
 * along the bottom. The middle stays each page's own: the home page and the
 * sub-pages keep the big "fall back? redesign..!", the projects page has its
 * own closing section above the footer and passes giant={false}.
 */
export default function SiteFooter({
  base = '/',
  home = false,
  giant = true,
  email = 'work@veeshal.me',
  end,
}: {
  base?: string;
  /** On the home page the section links are plain #anchors. */
  home?: boolean;
  giant?: boolean;
  email?: string;
  /** The bottom-right item; the contact email by default. */
  end?: ReactNode;
}) {
  const root = base;
  const section = (id: string) => (home ? `#${id}` : `${root}#${id}`);
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <a className="brand" href={root}><img src={`${root}assets/vee-logo-white.svg`} alt="vee logo" loading="lazy" /></a>
        <nav aria-label="Footer">
          <ul>
            <li><a href={home ? '#home' : root}>Home</a></li>
            <li><a href={section('intro')}>Intro</a></li>
            <li><a href={`${root}projects`}>Projects</a></li>
            <li><a href={`${root}timeline`}>Timeline</a></li>
            <li><a href={`${root}trustmrr`}>TrustMRR</a></li>
            <li><a href={`${root}blogs`}>Blogs</a></li>
            <li><a href={section('contact')}>Contact</a></li>
            <li><a href={section('about')}>About</a></li>
          </ul>
        </nav>
      </div>

      {giant ? (
        <div className="footer-giant">
          <span className="row"><span className="ghost">fall back<span className="amber">?</span></span></span>
          <span className="row"><span>redesign<span className="amber">..!</span></span></span>
        </div>
      ) : null}

      <div className="footer-bottom">
        <span>© 2026 veeshal d. bodosa</span>
        <span className="footer-sign">engineered with <em>precision</em>, crafted with <em>passion</em>.</span>
        <span>{end ?? <a href={`mailto:${email}`}>{email}</a>}</span>
      </div>
    </footer>
  );
}

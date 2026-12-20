import type { Metadata } from 'next';
import '@/styles/css/v2.css';
import '@/styles/css/v2-sub.css';
import '@/styles/css/projectsPage.css';
import '@/styles/css/work.css';
import '@/styles/css/rework.css';
import '@/styles/css/earnings.css';
import '@/styles/css/lightbox.css';
import '@/styles/css/kit.css';
import { ASSET_VERSION } from '@/lib/version';
import { featuredWork } from '@/lib/projects';
import { getEarnings } from '@/lib/earnings';
import { WORK } from '@/lib/work';
import { sbAsset, sbFetch, sbSetting } from '@/lib/supabase';
import Scripts from '../Scripts';
import SubShell from './SubShell';
import EarnOverview from './EarnOverview';
import { WorkGrid } from './Work';
import { STACK, ToolLogo } from './TechStack';
import KitToggles from './KitToggles';
import ReactBitsKit from './ReactBitsKit';
import { SpotlightLayer } from './react-bits/spotlight-layer';

// The work cards and the earnings are the live ones, so the page shows them as they are today.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Components · Veeshal D. Bodosa',
  description: 'Every part of veeshal.me on one page: colour, type, buttons, pills, fields, cards and bands.',
  robots: { index: false, follow: false },
  alternates: { canonical: 'https://veeshal.me/components' },
};

const SECTIONS = [
  ['react-bits', 'React Bits'],
  ['colour', 'Colour'],
  ['type', 'Type'],
  ['buttons', 'Buttons'],
  ['pills', 'Pills & labels'],
  ['fields', 'Fields'],
  ['cards', 'Cards'],
  ['mrr', 'TrustMRR'],
  ['bands', 'Bands'],
] as const;

const SWATCHES = [
  ['--paper', '#f8f7f3', 'page ground'],
  ['--paper-dim', '#efede5', 'wells, quiet fills'],
  ['--ink', '#111110', 'text, dark sections'],
  ['--ink-2', '#181816', 'raised on dark'],
  ['--ink-3', '#222220', 'cards on dark'],
  ['--amber', '#F9B646', 'the accent'],
  ['--amber-deep', '#e09a1f', 'accent on paper'],
  ['--coral', '#ff5f6d', 'the full stop'],
  ['--line', '#e2dfd6', 'hairlines on paper'],
  ['--muted', '#6f6c62', 'secondary text'],
  ['--muted-dark', '#a39f92', 'secondary on dark'],
] as const;

type Social = { label: string; url: string };
type Stat = { value: number; suffix?: string; label: string; link_text: string; link: string };

const FALLBACK_SOCIALS: Social[] = [
  { label: 'yt', url: 'https://www.youtube.com/@vxwshxl' },
  { label: 'ig', url: 'https://www.instagram.com/vxwshxl' },
  { label: 'git', url: 'https://github.com/vxwshxl' },
  { label: 'in', url: 'https://www.linkedin.com/in/vxwshxl' },
  { label: 'x', url: 'https://x.com/vxwshxl' },
];
const FALLBACK_STATS: Stat[] = [
  { value: 5, suffix: '', label: 'Developed Live', link_text: 'Coding Projects', link: 'projects' },
  { value: 15, suffix: '', label: 'Edited High-Quality', link_text: 'Video Projects', link: 'projects' },
  { value: 5, suffix: 'k', label: 'Monthly Visitors for', link_text: 'Bodo Okhrang', link: 'https://bodookhrang.com' },
];
const navHref = (link: string) => {
  const external = /^https?:\/\//.test(link);
  return { href: external ? link : '/' + link.replace(/^\/+/, ''), external };
};

export default async function Components() {
  const [work, board, liveSocials, liveStats] = await Promise.all([
    featuredWork(),
    getEarnings(),
    sbFetch<Social>('social_links', 'select=*&visible=eq.true&order=sort'),
    sbSetting<Stat[] | null>('stats', null),
  ]);
  // The home page's own figures and links (and its fallbacks), never made-up ones.
  const socials = liveSocials?.length ? liveSocials : FALLBACK_SOCIALS;
  const stats = Array.isArray(liveStats) && liveStats.length ? liveStats : FALLBACK_STATS;
  const cards = work.slice(0, 3);
  const icons = Object.fromEntries(board.projects.map((p) => [p.key, WORK[p.key] ? sbAsset(WORK[p.key].icon) : p.icon ?? null]));
  const stack = STACK.slice(0, 3).map((g) => ({ ...g, tools: g.tools.slice(0, 4) }));

  return (
    <>
      <SubShell>
        <section className="sub-hero">
          <p className="section-kicker"><span className="idx">//</span> the kit</p>
          <h1>components<span className="amber">.</span></h1>
          <p className="sub-note">Every part of veeshal.me on one page, live: the same classes, cards and figures the real pages use. Click anything.</p>
          <nav className="kit-nav" aria-label="Sections">
            {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
        </section>

        <Section id="react-bits" idx="00" title={<>react <span className="word amber">bits</span></>} note="the react bits pieces the site uses, on its own live stats and work. all of them hold still under reduced motion.">
          <ReactBitsKit
            stats={stats.map((st) => ({ value: st.value, suffix: st.suffix, label: `${st.label} ${st.link_text}` }))}
            work={cards[0] ? { name: cards[0].name, chip: cards[0].chip, sub: cards[0].host ?? cards[0].tag } : null}
          />
        </Section>

        <Section id="colour" idx="01" title={<>paper, ink <span className="word amber">&amp; amber</span></>} note="warm paper, near-black ink, one amber accent. coral is only ever the full stop.">
          <div className="kit-swatches">
            {SWATCHES.map(([name, hex, use]) => (
              <div key={name} className="kit-swatch">
                <span style={{ background: `var(${name})` }} />
                <p><b>{name}</b><small>{hex} · {use}</small></p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="type" idx="02" title={<>the <span className="word amber">type</span></>} note="clash display for headings, general sans for everything else. headings stay lowercase.">
          <div className="kit-type">
            <Row label="Display"><span className="sample kit-display">crafting code <span className="amber">&amp;</span> cinematics</span></Row>
            <Row label="Section title"><span className="sample kit-title">featured <span className="amber">projects</span></span></Row>
            <Row label="Kicker"><p className="section-kicker" style={{ margin: 0 }}><span className="idx">03</span> selected work</p></Row>
            <Row label="Body"><span className="sample kit-body-text">Welcome to a visual journey that blends code &amp; creativity.</span></Row>
            <Row label="Note"><span className="sample kit-muted">tap a card for the full story: what it does &amp; what it’s built with.</span></Row>
            <Row label="Code"><span className="sample kit-code">pnpm build &amp;&amp; pm2 reload veeshal</span></Row>
          </div>
        </Section>

        <Section id="buttons" idx="03" title={<>the <span className="word amber">buttons</span></>} note="outlined pills that fill with ink on hover; amber is the one solid button.">
          <Row label="Pill"><a href="#buttons" className="btn-pill">see the work <span className="arr">→</span></a></Row>
          <Row label="Ghost pill"><button type="button" className="btn-pill btn-ghost">details &amp; stack</button></Row>
          <Row label="Hero pair">
            <div className="cta-row" style={{ margin: 0 }}>
              <a href="#buttons" className="resume-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16L7 11H10V4H14V11H17L12 16ZM6 18V20H18V18H6Z" fill="currentColor" /></svg>
                resume
              </a>
              <a href="#buttons" className="btn-pill cta-secondary">see the work <span className="arr">→</span></a>
            </div>
          </Row>
          <Row label="Social">
            <div className="social-row" style={{ margin: 0 }}>
              {socials.map((so) => <a key={so.url} href={so.url} target="_blank" rel="noreferrer" className="social-icon">{so.label}</a>)}
            </div>
          </Row>
          <Row label="Submit">
            <div className="kit-dark" style={{ padding: 18 }}><button type="button" className="submit-btn" style={{ margin: 0 }}>send it →</button></div>
          </Row>
        </Section>

        <Section id="pills" idx="04" title={<>pills <span className="word amber">&amp; labels</span></>} note="filters on paper, choices on ink. one is always on.">
          <Row label="Filters"><KitToggles kind="filter-btn" items={[{ label: 'all', n: 24 }, { label: 'development', n: 14 }, { label: 'video', n: 7 }, { label: 'design', n: 3 }]} /></Row>
          <Row label="Choices">
            <div className="kit-dark pills" style={{ padding: 18 }}>
              <KitToggles kind="pill-btn" items={[{ label: 'Project Development' }, { label: 'Visual / Video Editing' }, { label: 'Redesign' }, { label: 'Hire Me' }]} />
            </div>
          </Row>
          <Row label="Badge"><span className="portrait-badge" style={{ position: 'static' }}>vee<span className="amber">.</span> · based in india</span></Row>
          <Row label="Stack pill">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {stack[0].tools.map((t) => (
                <span key={t.name} className="stack-pill"><span className="stack-pill-logo"><ToolLogo tool={t} /></span>{t.name}</span>
              ))}
            </div>
          </Row>
        </Section>

        <Section id="fields" idx="05" title={<>the <span className="word amber">fields</span></>} note="underlined fields whose label floats up in amber; the search box sits on paper.">
          <div className="kit-dark">
            <div className="form-row">
              <div className="form-group">
                <input type="text" id="kit-name" placeholder=" " />
                <label htmlFor="kit-name">Name</label>
              </div>
              <div className="form-group">
                <input type="email" id="kit-email" placeholder=" " defaultValue="hello@veeshal.me" />
                <label htmlFor="kit-email">Email Address</label>
              </div>
            </div>
            <div className="form-group message-group">
              <textarea id="kit-msg" placeholder=" " />
              <label htmlFor="kit-msg">Your message</label>
            </div>
          </div>
          <div style={{ marginTop: 24, maxWidth: 360 }}>
            <input type="text" placeholder="Search" className="search-input" aria-label="Search" />
          </div>
        </Section>

        <Section id="cards" idx="06" title={<>the <span className="word amber">cards</span></>} note="work cards open their popup; stack cards count their tools.">
          <div className="kit-cards">
            <WorkGrid items={cards} />
            <div className="stack-grid" style={{ marginTop: 28 }}>
              {stack.map((group) => (
                <div key={group.title} className="stack-card">
                  <SpotlightLayer color="var(--amber)" strength={0.45} />
                  <div className="stack-card-head">
                    <h3>{group.title}</h3>
                    <span className="stack-count">{String(group.tools.length).padStart(2, '0')}</span>
                  </div>
                  <ul>
                    {group.tools.map((tool) => (
                      <li key={tool.name}>
                        <span className="stack-tool-logo"><ToolLogo tool={tool} /></span>
                        <span className="stack-tool-text">
                          <span className="stack-tool-name">{tool.name}</span>
                          {tool.note ? <span className="stack-tool-note">{tool.note}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="stats kit-stats">
              {stats.map((st) => {
                const { href, external } = navHref(st.link);
                return (
                  <div className="stat-item" key={st.label}>
                    <h2><span className="plus">+</span><span className="count">{Math.trunc(st.value)}</span>{st.suffix ?? ''}</h2>
                    <p>{st.label}<br /><a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{st.link_text}</a></p>
                  </div>
                );
              })}
            </div>
          </div>
        </Section>

        <Section id="mrr" idx="07" title={<>trust <span className="word amber">mrr</span></>} note="the live earnings overview, exactly as the home page draws it.">
          <div className="kit-earn">
            <EarnOverview board={board} icons={icons} />
          </div>
        </Section>

        <section id="bands" className="kit-sec">
          <SectionHead idx="08" title={<>the <span className="word amber">bands</span></>} note="marquees between sections, on ink and on paper." />
          <Band dark words={['featured', 'projects', 'selected', 'work']} />
          <Band words={["let's talk", 'got a project?', "let's talk", 'got a project?']} />
          <div style={{ height: 'clamp(40px, 6vh, 72px)' }} />
        </section>
      </SubShell>

      <Scripts src={['/js/loader.js', '/js/subpage.js', '/js/lightbox.js', '/js/workDialogs.js']} version={ASSET_VERSION} />
    </>
  );
}

function SectionHead({ idx, title, note }: { idx: string; title: React.ReactNode; note?: string }) {
  return (
    <div className="section-head">
      <div>
        <p className="section-kicker"><span className="idx">{idx}</span> components</p>
        <h2 className="section-title">{title}</h2>
      </div>
      {note ? <p className="section-note">{note}</p> : null}
    </div>
  );
}

function Section({ id, idx, title, note, children }: { id: string; idx: string; title: React.ReactNode; note?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="kit-sec">
      <SectionHead idx={idx} title={title} note={note} />
      <div className="kit-body">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="kit-row">
      <span className="kit-label">{label}</span>
      <div className="kit-items">{children}</div>
    </div>
  );
}

function Band({ dark, words }: { dark?: boolean; words: string[] }) {
  const chunk = (
    <span className="band-chunk">
      {[...words, ...words].map((w, i) => (
        <span key={i}>
          {i % 2 ? <span className="o">{w}</span> : w} <span className="dot"></span>{' '}
        </span>
      ))}
    </span>
  );
  return (
    <div className={`band ${dark ? 'band-dark' : 'band-light'}`} aria-hidden="true">
      <div className="band-track">
        {chunk}
        {chunk}
      </div>
    </div>
  );
}

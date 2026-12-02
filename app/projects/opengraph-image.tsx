import { ImageResponse } from 'next/og';
import { allWork } from '@/lib/projects';
import { AMBER, INK, MUTED, MUTED_DARK, PAPER, ogFonts } from '@/lib/og';

/**
 * The share banner for /projects, drawn from the live project list: the
 * page's headline on paper with the count, and on the ink card how the work
 * splits between development, video and design, with the latest of each.
 * Re-drawn at most once an hour.
 */
export const alt = 'All projects by Veeshal D. Bodosa: web platforms, apps, films and design work';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 3600;

const CATS = [
  { cat: 'development', label: 'Development', color: AMBER },
  { cat: 'video', label: 'Video', color: '#7aa8ff' },
  { cat: 'design', label: 'Design', color: '#6fd39a' },
] as const;

// Names arrive with a little markup (<em>, entities); the banner wants plain text.
const plain = (html: string) =>
  html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/&[a-z]+;/g, ' ').trim();

export default async function Image() {
  const [work, fonts] = await Promise.all([allWork(), ogFonts()]);
  const top = Math.max(1, ...CATS.map((c) => work.filter((w) => w.cat === c.cat).length));
  const rows = CATS.map((c) => {
    const items = work.filter((w) => w.cat === c.cat);
    return { ...c, n: items.length, latest: items.slice(0, 2).map((w) => plain(w.name)).join(' · ') };
  }).filter((r) => r.n > 0);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: PAPER, padding: 56, fontFamily: 'General', color: INK }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 540 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: MUTED }}>
            <div style={{ width: 40, height: 2, background: AMBER }} />
            veeshal.me / projects
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Clash', fontSize: 92, lineHeight: 0.95, letterSpacing: -3 }}>
            <div style={{ display: 'flex' }}>
              all&nbsp;<span style={{ color: AMBER }}>projects,</span>
            </div>
            <div style={{ display: 'flex' }}>in detail.</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, fontSize: 24, color: MUTED }}>
            <span style={{ fontFamily: 'Clash', fontSize: 58, letterSpacing: -2, color: INK }}>{work.length}</span>
            builds, films &amp; designs
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 'auto', width: 520, background: INK, borderRadius: 28, padding: 34, color: PAPER }}>
          <div style={{ display: 'flex', fontSize: 20, color: AMBER }}>the garage</div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', flex: 1, marginTop: 10 }}>
            {rows.map((r) => (
              <div key={r.cat} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', fontSize: 26 }}>
                  <span style={{ color: '#f3f1ea' }}>{r.label}</span>
                  <span style={{ marginLeft: 'auto', fontFamily: 'Clash', fontSize: 36, color: r.color }}>{r.n}</span>
                </div>
                <div style={{ display: 'flex', height: 10, borderRadius: 5, background: 'rgba(248,247,243,0.08)' }}>
                  <div style={{ width: Math.max(10, (r.n / top) * 452), height: 10, borderRadius: 5, background: r.color }} />
                </div>
                <div style={{ display: 'flex', fontSize: 17, color: MUTED_DARK }}>{r.latest}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}

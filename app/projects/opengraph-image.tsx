import { ImageResponse } from 'next/og';
import { getEarnings } from '@/lib/earnings';
import { allWork } from '@/lib/projects';

/**
 * The share banner for /projects, drawn from live data: the page's headline
 * on paper, the counts and earnings beside it, and the year's earnings as
 * amber bars on an ink card (recurring solid, one-off payments lighter).
 * Re-drawn at most once an hour.
 */
export const alt = 'All projects by Veeshal D. Bodosa: web platforms, apps, films and design, with what they earn';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 3600;

const PAPER = '#f8f7f3';
const INK = '#111110';
const AMBER = '#F9B646';
const MUTED = '#6f6c62';

/** Fontshare serves a TTF for each family; the renderer cannot read woff2. */
async function font(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://api.fontshare.com/v2/css?f[]=${family}@${weight}`, { next: { revalidate: 86400 } })).text();
    const url = css.match(/url\('([^']+\.ttf)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url.startsWith('//') ? `https:${url}` : url, { next: { revalidate: 86400 } })).arrayBuffer();
  } catch {
    return null;
  }
}

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export default async function Image() {
  const [board, work, display, body] = await Promise.all([getEarnings(), allWork(), font('clash-display', 600), font('general-sans', 500)]);
  const fonts = [
    ...(display ? [{ name: 'Clash', data: display, weight: 600 as const }] : []),
    ...(body ? [{ name: 'General', data: body, weight: 500 as const }] : []),
  ];

  const cols = board.window.map((month) => {
    let rec = 0;
    let once = 0;
    for (const p of board.projects.filter((x) => x.group === 'project')) {
      const e = p.months.find((m) => m.month === month)?.earned ?? 0;
      if (p.kind === 'recurring') rec += e;
      else once += e;
    }
    return { month, rec, once };
  });
  // Scale to the recurring months so the monthly trend reads; a one-off taller
  // than that is capped at the card's height.
  const peak = Math.max(1, ...cols.map((c) => c.rec)) * 1.25;
  const names = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: PAPER, padding: 56, fontFamily: 'General', color: INK }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 560 }}>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 24, color: MUTED }}>
            <div style={{ display: 'flex' }}>
              {work.length} builds, films &amp; designs by Veeshal D. Bodosa
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: 26, color: INK }}>
              <span>{inr(board.total)} earned</span>
              <span style={{ color: MUTED }}>·</span>
              <span>
                <span style={{ color: '#b8790d' }}>{inr(board.monthlyRate)}</span>/mo recurring
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 'auto', width: 500, background: INK, borderRadius: 28, padding: 32, color: PAPER }}>
          <div style={{ display: 'flex', fontSize: 20, color: AMBER }}>earnings — live</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 10 }}>
            <span style={{ fontFamily: 'Clash', fontSize: 64, letterSpacing: -2 }}>{inr(board.total12)}</span>
            <span style={{ fontSize: 22, color: '#a39f92' }}>in 12 months</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flex: 1, marginTop: 24 }}>
            {cols.map((c, i) => {
              const recH = Math.min(1, c.rec / peak) * 260;
              // A one-off sits on top at its own scale, clipped only if it outgrows the card.
              const onceH = c.once ? Math.min((c.once / peak) * 260, 260 - recH) : 0;
              return (
                <div key={c.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: 8 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: 260, width: '100%' }}>
                    {onceH ? <div style={{ height: onceH, background: 'rgba(249,182,70,0.38)', borderRadius: '6px 6px 0 0' }} /> : null}
                    {recH ? (
                      <div style={{ height: Math.max(4, recH), background: AMBER, borderRadius: onceH ? 0 : '6px 6px 2px 2px' }} />
                    ) : (
                      <div style={{ height: 3, background: 'rgba(248,247,243,0.12)', borderRadius: 2 }} />
                    )}
                  </div>
                  <span style={{ fontSize: 15, color: '#a39f92' }}>{names[Number(c.month.slice(5)) - 1]}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 18, marginTop: 16, fontSize: 16, color: '#a39f92' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: AMBER }} /> recurring
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(249,182,70,0.38)' }} /> one-time
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}

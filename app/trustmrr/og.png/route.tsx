import { ImageResponse } from 'next/og';
import { getEarnings } from '@/lib/earnings';
import { revenueBySource } from '@/lib/earnings-scope';
import { AMBER, CORAL, INK, MUTED, MUTED_DARK, PALETTE, PAPER, inr, monthLabel, ogFonts } from '@/lib/og';

/**
 * The share banner for /trustmrr, from live figures: the headline and my
 * lifetime earnings on paper, and on the ink card where the revenue comes
 * from, one bar per source (the same colours as the page's revenue chart).
 *
 * A route rather than opengraph-image.tsx so the page can link it with a
 * version drawn from the figures (see bannerVersion): when an amount changes
 * the image URL changes too, and link previews fetch the new banner instead
 * of keeping a cached one. Drawn on each request from the same cached feeds
 * the page reads (ten minutes), so a new version never gets an old picture.
 */
const size = { width: 1200, height: 630 };
export const dynamic = 'force-dynamic';

export async function GET() {
  const [board, fonts] = await Promise.all([getEarnings(), ogFonts()]);
  const rows = revenueBySource(board.projects, 'lifetime').slice(0, 6);
  const total = rows.reduce((s, r) => s + r.revenue, 0) || 1;
  const top = Math.max(1, ...rows.map((r) => r.revenue));
  let next = 0;
  const colored = rows.map((r) => ({ ...r, color: r.prize ? CORAL : PALETTE[next++ % PALETTE.length] }));

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: PAPER, padding: 56, fontFamily: 'General', color: INK }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 520 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: MUTED }}>
            <div style={{ width: 40, height: 2, background: AMBER }} />
            veeshal.me / trustmrr
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Clash', fontSize: 86, lineHeight: 0.95, letterSpacing: -3 }}>
            <div style={{ display: 'flex' }}>lifetime</div>
            <div style={{ display: 'flex', color: AMBER }}>earnings,</div>
            <div style={{ display: 'flex' }}>in rupees.</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <span style={{ fontFamily: 'Clash', fontSize: 58, letterSpacing: -2 }}>{inr(board.lifetime.earned)}</span>
              <span style={{ fontSize: 22, color: MUTED }}>mine{board.lifetime.since ? ` since ${monthLabel(board.lifetime.since)}` : ''}</span>
            </div>
            <div style={{ display: 'flex', fontSize: 24, color: MUTED }}>
              <span style={{ color: INK, marginRight: 8 }}>{inr(board.lifetime.revenue)}</span>
              <span>{`total revenue${board.monthlyRate > 0 ? ` · ${inr(board.monthlyRate)}/mo recurring` : ''}`}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 'auto', width: 540, background: INK, borderRadius: 28, padding: 34, color: PAPER }}>
          <div style={{ display: 'flex', fontSize: 20, color: AMBER }}>where the revenue comes from · live</div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', flex: 1, marginTop: 14 }}>
            {colored.map((r) => (
              <div key={r.key} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', fontSize: 21 }}>
                  <div style={{ width: 12, height: 12, borderRadius: 3, background: r.color, marginRight: 12 }} />
                  <span style={{ color: '#e9e6dc' }}>{r.name}</span>
                  <span style={{ marginLeft: 'auto' }}>{inr(r.revenue)}</span>
                  <span style={{ width: 76, display: 'flex', justifyContent: 'flex-end', color: MUTED_DARK, fontSize: 18 }}>
                    {Math.round((r.revenue / total) * 100) || '<1'}%
                  </span>
                </div>
                <div style={{ display: 'flex', height: 8, borderRadius: 4, background: 'rgba(248,247,243,0.08)' }}>
                  <div style={{ width: Math.max(6, (r.revenue / top) * 472), height: 8, borderRadius: 4, background: r.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}

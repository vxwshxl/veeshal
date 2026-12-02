import { ImageResponse } from 'next/og';
import { getEarnings } from '@/lib/earnings';
import { HACKATHONS, myShare } from '@/lib/prizes';
import { AMBER, CORAL, INK, MUTED, MUTED_DARK, PAPER, inr, monthLabel, ogFonts } from '@/lib/og';

/**
 * The share banner for /timeline: the page's "Glory Logged." on paper with
 * what it earned, and the record on the ink card: the internship, then each
 * hackathon with its placing, my share and the whole prize.
 * Re-drawn at most once an hour.
 */
export const alt = 'Timeline of Veeshal D. Bodosa: an internship at IIT Guwahati Technology Incubation Centre and five hackathon podiums, with the prize money';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 3600;

export default async function Image() {
  const [board, fonts] = await Promise.all([getEarnings(), ogFonts()]);
  const intern = board.projects.find((p) => p.key === 'iitgtic.itsjeu.com');
  const prizeTotal = HACKATHONS.reduce((s, h) => s + h.prize, 0);
  const prizeMine = HACKATHONS.reduce((s, h) => s + myShare(h), 0);
  const mine = prizeMine + (intern?.total ?? 0);
  const whole = prizeTotal + (intern?.totalRevenue ?? intern?.total ?? 0);
  const wins = HACKATHONS.filter((h) => h.result === 'Winner').length;

  const rows = [
    ...(intern
      ? [{ key: 'iitg', name: 'IIT Guwahati TIC', tag: 'Internship', when: 'Jul to Oct 2026', amount: inr(intern.total), of: intern.totalRevenue ? `of ${inr(intern.totalRevenue)}` : 'stipend', tagColor: AMBER }]
      : []),
    ...HACKATHONS.map((h) => ({
      key: h.slug,
      name: h.name,
      tag: h.result,
      when: monthLabel(h.month),
      amount: inr(myShare(h)),
      of: h.team > 1 ? `of ${inr(h.prize)}` : 'solo',
      tagColor: CORAL,
    })),
  ];

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: PAPER, padding: 56, fontFamily: 'General', color: INK }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: MUTED }}>
            <div style={{ width: 40, height: 2, background: AMBER }} />
            veeshal.me / timeline
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Clash', fontSize: 120, lineHeight: 0.92, letterSpacing: -4 }}>
            <div style={{ display: 'flex' }}>Glory</div>
            <div style={{ display: 'flex', color: AMBER }}>Logged.</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', fontSize: 24, color: MUTED }}>
              1 internship · {HACKATHONS.length} hackathon podiums, {wins} wins
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, fontSize: 24, color: MUTED }}>
              <span style={{ fontFamily: 'Clash', fontSize: 46, letterSpacing: -1.5, color: INK }}>{inr(mine)}</span>
              earned · {inr(whole)} in all
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 'auto', width: 560, background: INK, borderRadius: 28, padding: '30px 32px', color: PAPER }}>
          <div style={{ display: 'flex', fontSize: 20, color: AMBER }}>internship &amp; hackathons · my share</div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, marginTop: 14 }}>
            {rows.map((r, i) => (
              <div
                key={r.key}
                style={{ display: 'flex', alignItems: 'center', paddingTop: 12, borderTop: i ? '1px solid rgba(248,247,243,0.1)' : '1px solid transparent' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 22, color: '#f3f1ea' }}>{r.name}</span>
                  <span style={{ display: 'flex', gap: 8, fontSize: 16, color: MUTED_DARK }}>
                    <span style={{ color: r.tagColor }}>{r.tag}</span>· {r.when}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginLeft: 'auto', gap: 4 }}>
                  <span style={{ fontSize: 24, color: AMBER }}>{r.amount}</span>
                  <span style={{ fontSize: 15, color: MUTED_DARK }}>{r.of}</span>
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

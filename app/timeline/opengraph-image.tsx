import { ImageResponse } from 'next/og';
import { HACKATHONS } from '@/lib/prizes';
import { AMBER, CORAL, INK, MUTED, MUTED_DARK, PAPER, monthLabel, ogFonts } from '@/lib/og';

/**
 * The share banner for /timeline: the page's "Glory Logged." on paper with
 * the counts, and the record on the ink card: the internship, then each
 * hackathon with its placing and where it was held.
 */
export const alt = 'Timeline of Veeshal D. Bodosa: an internship at IIT Guwahati Technology Incubation Centre and five hackathon podiums';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  const fonts = await ogFonts();
  const wins = HACKATHONS.filter((h) => h.result === 'Winner').length;

  const rows = [
    { key: 'iitg', name: 'IIT Guwahati TIC', tag: 'Internship', when: 'Jul to Oct 2026', right: 'Software Development', sub: 'two-intern team', tagColor: AMBER },
    ...HACKATHONS.map((h) => ({
      key: h.slug,
      name: h.name,
      tag: h.result,
      when: monthLabel(h.month),
      right: h.place.length > 26 ? h.place.split(', ').pop()! : h.place,
      sub: h.team > 1 ? `team of ${h.team}` : 'solo',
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
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, fontSize: 24, color: MUTED }}>
              <span style={{ fontFamily: 'Clash', fontSize: 46, letterSpacing: -1.5, color: INK }}>{HACKATHONS.length} podiums</span>
              {wins} wins
            </div>
            <div style={{ display: 'flex', fontSize: 24, color: MUTED }}>1 internship at IIT Guwahati TIC</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 'auto', width: 560, background: INK, borderRadius: 28, padding: '30px 32px', color: PAPER }}>
          <div style={{ display: 'flex', fontSize: 20, color: AMBER }}>internship &amp; hackathons</div>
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
                  <span style={{ fontSize: 18, color: '#e9e6dc' }}>{r.right}</span>
                  <span style={{ fontSize: 15, color: MUTED_DARK }}>{r.sub}</span>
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

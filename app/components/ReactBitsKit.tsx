'use client';

import { useState } from 'react';
import BorderGlow from './react-bits/BorderGlow';
import ClickSpark from './react-bits/ClickSpark';
import Counter from './react-bits/Counter';
import DotGrid from './react-bits/DotGrid';
import GlareHover from './react-bits/GlareHover';
import GradientText from './react-bits/GradientText';
import Magnet from './react-bits/Magnet';
import ShinyText from './react-bits/ShinyText';
import SpotlightCard from './react-bits/SpotlightCard';

/* The site's colours as literal values: canvas effects can't read CSS variables. */
const AMBER = '#F9B646';
const AMBER_DEEP = '#e09a1f';
const AMBER_SOFT = '#ffd98a';

type Stat = { value: number; suffix?: string; label: string };
type Work = { name: string; chip: string; sub: string };

/**
 * React Bits on veeshal.me, for /components: the dependency-free React Bits pieces the site
 * can use, drawn on the site's own content. The figures are the live stats from Supabase and
 * the card is a real project, never invented. Each piece sizes from its column and stays
 * still when the system asks for reduced motion.
 */
export default function ReactBitsKit({ stats, work }: { stats: Stat[]; work: Work | null }) {
  const [sent, setSent] = useState(false);

  return (
    <div className="rb-kit">
      {/* Headline: text effects over an interactive dot field, on ink. */}
      <div className="rb-hero">
        <div aria-hidden="true" className="rb-hero-dots">
          <DotGrid dotSize={4} gap={22} baseColor="#2a2925" activeColor={AMBER} proximity={110} shockRadius={200} shockStrength={4} fade={0.5} dpr={2} />
        </div>
        <div className="rb-hero-copy">
          <ShinyText text="creative developer · video editor" color="#a39f92" shineColor="#ffffff" speed={2.8} className="rb-kicker" />
          <p className="rb-display">
            crafting code <GradientText colors={[AMBER, AMBER_SOFT, AMBER_DEEP, AMBER]} animationSpeed={6}>&amp; cinematics</GradientText>
          </p>
          <p className="rb-muted">move the pointer across the dots; click to send a ripple through them.</p>
        </div>
      </div>

      {/* The live stats on spotlight cards; the digits roll to each figure. */}
      {stats.length ? (
        <div className="rb-stats">
          {stats.slice(0, 3).map((st) => (
            <SpotlightCard key={st.label} theme="light" spotlightColor={AMBER} className="rb-card">
              <p className="rb-label">{st.label}</p>
              <p className="rb-figure">
                <span className="plus">+</span>
                <Counter value={Math.trunc(st.value)} fontSize={40} fontWeight={600} textColor="currentColor" tabular />
                {st.suffix ?? ''}
              </p>
            </SpotlightCard>
          ))}
        </div>
      ) : null}

      {/* A project with a glowing edge, and a glare card holding the two actions. */}
      <div className="rb-pair">
        {work ? (
          <BorderGlow backgroundColor="#ffffff" glowColor="38 94 63" colors={[AMBER, AMBER_SOFT, '#ff5f6d']} borderRadius={20} fillOpacity={0.16} className="rb-fill">
            <div className="rb-pad">
              <p className="rb-label">{work.chip}</p>
              <p className="rb-name">{work.name}</p>
              <p className="rb-muted">{work.sub}</p>
            </div>
          </BorderGlow>
        ) : null}
        <GlareHover background="#ffffff" borderColor="var(--line)" borderRadius="20px" glareColor={AMBER} glareOpacity={0.22} className="rb-fill" style={{ width: '100%' }}>
          <div className="rb-pad rb-actions-card">
            <div>
              <p className="rb-label">actions</p>
              <p className="rb-muted">the first button leans toward the pointer; the second throws sparks when pressed.</p>
            </div>
            <div className="rb-actions">
              <Magnet padding={60} magnetStrength={3}>
                <a href="/projects" className="btn-pill">see the work <span className="arr">→</span></a>
              </Magnet>
              <ClickSpark sparkColor={[AMBER, AMBER_DEEP]} sparkCount={10} sparkRadius={26} className="rb-fit">
                <button type="button" className="btn-pill" onClick={() => setSent((s) => !s)}>
                  {sent ? 'sent' : "let's talk"} <span className="arr">→</span>
                </button>
              </ClickSpark>
            </div>
          </div>
        </GlareHover>
      </div>
    </div>
  );
}

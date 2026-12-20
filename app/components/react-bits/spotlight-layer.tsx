"use client";

import SpotlightCard from "./SpotlightCard";

/**
 * React Bits SpotlightCard as a layer inside any card: a light that follows the cursor and a
 * glow along the edge, painted over the card's own background and under its content. The card
 * needs `relative isolate` (so the layer can sit between the two) and keeps its own surface,
 * element and behaviour; the layer never takes clicks. Still under reduced motion.
 */
export function SpotlightLayer({ color = "var(--kit-green)", strength = 0.55 }: { color?: string; strength?: number }) {
  return (
    <SpotlightCard
      bare
      aria-hidden
      theme="light"
      spotlightColor={color}
      intensity={strength}
      borderGlow={0.9}
      spotlightSize={220}
      className="pointer-events-none rounded-[inherit]"
      style={{ position: "absolute", inset: 0, zIndex: -1 }}
    />
  );
}

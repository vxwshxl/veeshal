/**
 * Shared pieces for the live share banners (opengraph-image.tsx files):
 * the colours, the rupee format and the two Fontshare faces.
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const PAPER = '#f8f7f3';
export const INK = '#111110';
export const AMBER = '#F9B646';
export const AMBER_DEEP = '#b8790d';
export const CORAL = '#ff5f6d';
export const MUTED = '#6f6c62';
export const MUTED_DARK = '#a39f92';
/** Source colours on the ink card, the same order the revenue chart uses. */
export const PALETTE = ['#F9B646', '#6fd39a', '#7aa8ff', '#c792ea', '#5fd0d0', '#f3a3c4', '#d9d3c0'];

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthLabel = (key: string) => `${MONTHS[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;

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

/** Clash Display for headlines, General Sans for the rest. */
export async function ogFonts() {
  const [display, body] = await Promise.all([font('clash-display', 600), font('general-sans', 500)]);
  return [
    ...(display ? [{ name: 'Clash', data: display, weight: 600 as const }] : []),
    ...(body ? [{ name: 'General', data: body, weight: 500 as const }] : []),
  ];
}

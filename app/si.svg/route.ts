import { STACK_TOOLS, brandColor, type Tool } from '@/app/components/TechStack';
import { WORK_TOOLS } from '@/lib/work';

/**
 * Every tool logo on the site as one SVG sprite, drawn with `<use href="/si.svg#slug">`
 * (see ToolLogo). Built once at build time; the `?v=` on each reference changes with every
 * deploy, so a long cache never serves an old set.
 */
export const dynamic = 'force-static';

export function GET() {
  const seen = new Map<string, string>();
  for (const tool of [...STACK_TOOLS, ...WORK_TOOLS] as Tool[]) {
    const icon = tool.icon;
    if (!icon || seen.has(icon.slug)) continue;
    seen.set(
      icon.slug,
      `<symbol id="${icon.slug}" viewBox="0 0 24 24"><path fill="${brandColor(icon)}" d="${icon.path}"/></symbol>`,
    );
  }
  const body = `<svg xmlns="http://www.w3.org/2000/svg">${[...seen.values()].join('')}</svg>`;
  return new Response(body, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

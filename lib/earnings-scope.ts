/**
 * Which earnings each board shows. Kept apart from lib/earnings.ts so the
 * client board can import it without the feed-reading server code.
 *   projects  client work and products (/projects)
 *   timeline  the internship and the hackathon prizes (/timeline)
 *   lifetime  everything (/earnings, the home page)
 */
export type Scope = 'projects' | 'timeline' | 'lifetime';

/** The timeline's own entries that are also projects: the IIT Guwahati internship. */
export const TIMELINE_KEYS = new Set(['iitgtic.itsjeu.com']);

export const inScope = (scope: Scope, p: { group: 'project' | 'hackathon'; key: string }) =>
  scope === 'projects' ? p.group === 'project' : scope === 'timeline' ? p.group === 'hackathon' || TIMELINE_KEYS.has(p.key) : true;

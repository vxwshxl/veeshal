'use client';

import { useEffect } from 'react';

const GSAP = [
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
];

/**
 * Loads the site's vanilla JS after hydration, like the PHP <body> footer did,
 * and runs it in the order given: GSAP, then ScrollTrigger, then each file.
 *
 * - The scripts are added once the page has hydrated (they change the DOM, so
 *   running them earlier would trip React's hydration check).
 * - `async = false` keeps the order. Scripts added from script are async by
 *   default and run in whatever order they arrive, so a same-origin file such
 *   as v2.js could run before GSAP from the CDN ("gsap is not defined").
 * - `?v` busts the browser cache on every deploy (this is the fix for the
 *   "need a hard refresh after updating" problem from the PHP site).
 * - A script already on the page is not added twice.
 */
export default function Scripts({
  src,
  version,
}: {
  src: string[];
  version: string;
}) {
  useEffect(() => {
    for (const url of [...GSAP, ...src.map((s) => `${s}?v=${version}`)]) {
      if (document.querySelector(`script[src="${url}"]`)) continue;
      const el = document.createElement('script');
      el.src = url;
      el.async = false;
      document.body.appendChild(el);
    }
    // Once per page: the list is fixed for each page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

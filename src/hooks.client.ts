import { start } from '#lib/analytics.ts';

/** Analytics loads after the page, so it never delays the first paint. */
export function init() {
  if (document.readyState === 'complete') void start();
  else addEventListener('load', () => void start(), { once: true });
}

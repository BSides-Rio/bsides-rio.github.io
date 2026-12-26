import { start } from '#lib/analytics.ts';

export function init() {
  if (document.readyState === 'complete') void start();
  else addEventListener('load', () => void start(), { once: true });
}

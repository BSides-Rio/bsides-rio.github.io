import type { HandleClientError } from '@sveltejs/kit/hooks';
import { report, start } from '#lib/analytics.ts';

export function init() {
  if (document.readyState === 'complete') start();
  else addEventListener('load', () => start(), { once: true });
}

export const handleError: HandleClientError = ({ error }) => {
  void report(error);
};

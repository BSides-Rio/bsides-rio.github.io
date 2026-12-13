import home from '../../content/home.md?raw';
import { readPage } from '#lib/server/content.ts';

export function load() {
  return readPage<{
    tagline: string;
    slogan: string;
    mascot: string;
    firstTap: string;
    secondTap: string;
    secretHint: string;
    secretTitle: string;
    secretText: string;
    secretClose: string;
  }>(home);
}

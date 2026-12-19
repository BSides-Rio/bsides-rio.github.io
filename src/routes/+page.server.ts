import home from '../../content/home.md?raw';
import backers from '../../content/backers.json';
import { readPage } from '#lib/server/content.ts';

export function load() {
  const page = readPage<{
    tagline: string;
    slogan: string;
    art: string;
    artist: { label: string; name: string; handle: string; url: string };
    wall: string[];
    mascot: string;
    firstTap: string;
    secondTap: string;
    secretHint: string;
    secretTitle: string;
    secretText: string;
    secretClose: string;
  }>(home);
  return { ...page, backers };
}

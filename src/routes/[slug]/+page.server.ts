import { error } from '@sveltejs/kit';
import { readPage } from '#lib/server/content.ts';
import type { Spot } from '#lib/art.ts';
import type { PageServerLoadEvent } from './$types';

const sources = import.meta.glob<string>(['../../../content/*.md', '!../../../content/home.md'], {
  eager: true,
  query: '?raw',
  import: 'default',
});

const pages = Object.values(sources).map((source) =>
  readPage<{
    art: Spot;
    summary?: string;
  }>(source),
);

export const entries = () => pages.map((page) => ({ slug: page.permalink.slice(1) }));

export const load = ({ params }: Pick<PageServerLoadEvent, 'params'>) => {
  const page = pages.find((page) => page.permalink === '/' + params.slug);
  if (!page) error(404);
  return page;
};

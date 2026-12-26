import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { readPage } from '../src/lib/server/content.ts';
import { load as loadHome } from '../src/routes/+page.server.ts';
import { entries } from '../src/routes/[slug]/+page.server.ts';
import ui from '../content/ui.json';
import { layers, spots } from '../src/lib/art.ts';

describe('Markdown content', () => {
  it('renders headings, links and body separators with CRLF line endings', () => {
    const source = [
      '---',
      'title: Test',
      'permalink: /test.html',
      '---',
      '## Header',
      '',
      '---',
      '',
      '[Link](/)',
    ].join('\r\n');
    const page = readPage(source);
    expect(page.title).toBe('Test');
    expect(page.html).toContain('<h2>Header</h2>');
    expect(page.html).toContain('<hr>');
    expect(page.html).toContain('<a href="/">Link</a>');
  });

  it.each([
    '',
    '# No metadata',
    '---\ntitle: Missing URL\n---\nText',
    '---\npermalink: /\n---\nText',
    '---\ntitle: Test\npermalink: relative\n---\nText',
  ])('rejects invalid page metadata %#', (source) => {
    expect(() => readPage(source)).toThrow();
  });

  it('keeps published URLs unique and every navigation link reachable', async () => {
    const paths = [loadHome().permalink, ...(await entries()).map(({ slug }) => '/' + slug)];
    expect(paths.sort()).toEqual([
      '/',
      '/codigo-de-conduta.html',
      '/contato.html',
      '/privacidade.html',
      '/schedule.html',
      '/speakers.html',
    ]);
    for (const [, href] of ui.navigation) expect(paths).toContain(href);
    const listed = [
      ...readFileSync('static/sitemap.xml', 'utf8').matchAll(
        /<loc>https:\/\/bsides\.rio\.br([^<]*)<\/loc>/g,
      ),
    ];
    expect(listed.map(([, path]) => path)).toEqual(paths);
    expect(readFileSync('static/robots.txt', 'utf8')).toContain(
      'Sitemap: https://bsides.rio.br/sitemap.xml',
    );
  });

  const files = import.meta.glob<string>('../content/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  });
  it.each(Object.entries(files))('checks links and illustrations in %s', (_, source) => {
    const page = readPage<{ art?: string }>(source);
    expect(page.html.trim()).not.toBe('');
    for (const link of page.links ?? []) {
      expect(link.label).toBeTruthy();
      if (link.url.startsWith('/')) expect(existsSync('static' + link.url)).toBe(true);
      else expect(new URL(link.url).protocol).toBe('https:');
    }
    if (page.permalink !== '/') expect(Object.keys(spots)).toContain(page.art);
    for (const layer of layers) {
      for (const file of ['.avif', '-640.avif', '.webp', '-640.webp'])
        expect(existsSync('static/images/hekate/' + layer.name + file)).toBe(true);
    }
  });
});

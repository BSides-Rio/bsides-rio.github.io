import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Layout from '../src/routes/+layout.svelte';
import Page from '../src/routes/[slug]/+page.svelte';
import { load } from '../src/routes/[slug]/+page.server.ts';

vi.mock('$app/state', () => ({ page: { url: new URL('https://bsides.rio.br/') } }));
vi.mock('$app/navigation', () => ({ afterNavigate: vi.fn(), onNavigate: vi.fn() }));

const target = document.body;
beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: true })));
afterEach(() => {
  target.replaceChildren();
  vi.unstubAllGlobals();
});

it('renders the archive links outside client navigation', async () => {
  const children = createRawSnippet(() => ({ render: () => '<main>Test</main>' }));
  const layout = mount(Layout, { target, props: { children, data: {}, params: {} } });
  flushSync();
  const links = target.querySelectorAll('footer [data-sveltekit-reload] a');
  expect([...links].map((a) => a.getAttribute('href'))).toEqual(['/2025/', '/2026/']);
  await unmount(layout);
});

it('returns 404 for an unknown page', () => {
  expect(() => load({ params: { slug: 'missing.html' } })).toThrow(
    expect.objectContaining({ status: 404 }),
  );
});

it.each([
  ['schedule.html', '.seconds', 2],
  ['speakers.html', '.glint', 2],
  ['contato.html', '.art-contact .keys', 1],
  ['codigo-de-conduta.html', '.relay', 0],
] as const)('renders %s from Markdown', async (slug, detail, count) => {
  const params = { slug };
  const data = load({ params });
  const page = mount(Page, { target, props: { data, params, form: null } });
  flushSync();
  expect(target.querySelector('h1')?.textContent).toBe(data.title);
  expect(target.querySelector(detail)).not.toBeNull();
  expect(target.querySelectorAll('.section-links a')).toHaveLength(count);
  if (slug === 'contato.html') {
    expect(target.querySelector('.art-contact img')?.getAttribute('src')).toBe('/images/gato.webp');
    expect(target.querySelectorAll('.art-contact .eyelid')).toHaveLength(2);
    expect(target.querySelector('.art-contact .collar')).not.toBeNull();
    expect(target.querySelector('a[href="mailto:contato@bsides.rio.br"]')).not.toBeNull();
  }
  if (slug === 'schedule.html') expect(target.querySelector('.headlamp, .breeze')).toBeNull();
  if (slug === 'codigo-de-conduta.html') {
    expect(target.querySelectorAll('article li').length).toBeGreaterThan(40);
    expect(target.querySelectorAll('article a').length).toBeGreaterThan(0);
  }
  await unmount(page);
});

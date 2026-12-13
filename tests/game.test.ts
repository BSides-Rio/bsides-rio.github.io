import { expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { match } from '../src/params.ts';
import { entries, load } from '../src/routes/[game=uuid]/+page.server.ts';
import Game from '../src/routes/[game=uuid]/+page.svelte';
import ui from '../content/ui.json';

it('generates one fresh UUID v4 per build without adding navigation links', async () => {
  const first = await entries();
  const second = await entries();
  expect(first).toHaveLength(1);
  expect(match(first[0].game)).toBe(true);
  expect(second[0].game).not.toBe(first[0].game);
  expect(ui.navigation.some(([, href]) => match(href.split('/')[1]))).toBe(false);
});

it.each(['game', 'schedule.html', 'contato.html', '00000000-0000-0000-0000-000000000000'])(
  'rejects %s as a game URL',
  (slug) => {
    expect(match(slug)).toBe(false);
  },
);

it('prevents indexing and referrer sharing on the game page', async () => {
  const [params] = await entries();
  const page = mount(Game, { target: document.body, props: { data: load(), params, form: null } });
  flushSync();
  expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
  expect(document.querySelector('meta[name="referrer"]')?.getAttribute('content')).toBe('no-referrer');
  expect(document.querySelector('#game h1')).not.toBeNull();
  await unmount(page);
});

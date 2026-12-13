import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { match } from '../src/params.ts';
import { entries, load } from '../src/routes/[game=uuid]/+page.server.ts';
import Game from '../src/routes/[game=uuid]/+page.svelte';
import ui from '../content/ui.json';

const music = { play: vi.fn(async () => {}), pause: vi.fn(), loop: false, volume: 1 };

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    'Audio',
    vi.fn(function () {
      return music;
    }),
  );
});

afterEach(() => vi.unstubAllGlobals());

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

it('starts, moves, pauses and resumes the arcade with keyboard controls', async () => {
  const [params] = await entries();
  const page = mount(Game, { target: document.body, props: { data: load(), params, form: null } });
  flushSync();
  const press = (key: string) => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key }));
    flushSync();
  };
  const button = document.querySelector<HTMLButtonElement>('.action')!;
  button.click();
  flushSync();
  expect(document.querySelector('.panel')).toBeNull();
  press('ArrowRight');
  await new Promise((resolve) => setTimeout(resolve, 100));
  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight' }));
  press('p');
  expect(document.querySelector('.panel')).not.toBeNull();
  press('Escape');
  expect(document.querySelector('.panel')).toBeNull();
  window.dispatchEvent(new Event('blur'));
  flushSync();
  expect(document.querySelector('.panel')).not.toBeNull();
  await unmount(page);
});

it('handles a drag across the board, touch buttons and sound toggles', async () => {
  const [params] = await entries();
  const page = mount(Game, { target: document.body, props: { data: load(), params, form: null } });
  flushSync();
  const board = document.querySelector<HTMLElement>('.board')!;
  const sound = document.querySelector<HTMLButtonElement>('header button')!;
  sound.click();
  flushSync();
  expect(sound.getAttribute('aria-pressed')).toBe('false');
  board.setPointerCapture = () => {};
  board.hasPointerCapture = () => true;
  board.getBoundingClientRect = () => new DOMRect(0, 0, 240, 360);
  document.querySelector<HTMLButtonElement>('.action')!.click();
  flushSync();
  board.dispatchEvent(new PointerEvent('pointerdown', { clientX: 55, isPrimary: true, bubbles: true }));
  flushSync();
  const player = document.querySelector('use[href="#bird"]')!.parentElement!;
  expect(player.getAttribute('transform')).toContain('translate(55 306)');
  board.dispatchEvent(new PointerEvent('pointermove', { clientX: 201, isPrimary: true, bubbles: true }));
  flushSync();
  expect(player.getAttribute('transform')).toContain('translate(201 306)');
  for (const button of document.querySelectorAll('footer button')) {
    for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'pointerleave'])
      button.dispatchEvent(new PointerEvent(type, { bubbles: true }));
  }
  await unmount(page);
});

it('starts one samba loop on play and follows pause, mute, resume and unmount', async () => {
  const [params] = await entries();
  const page = mount(Game, { target: document.body, props: { data: load(), params, form: null } });
  flushSync();
  const click = (selector: string) => {
    document.querySelector<HTMLButtonElement>(selector)!.click();
    flushSync();
  };
  expect(Audio).not.toHaveBeenCalled();
  click('.action');
  expect(Audio).toHaveBeenCalledWith('/audio/samba.mp3');
  expect(music.loop).toBe(true);
  expect(music.play).toHaveBeenCalledTimes(1);
  click('header button');
  expect(music.pause).toHaveBeenCalledTimes(1);
  click('header button');
  expect(music.play).toHaveBeenCalledTimes(2);
  click('header button:last-child');
  expect(music.pause).toHaveBeenCalledTimes(2);
  click('.action');
  expect(music.play).toHaveBeenCalledTimes(3);
  expect(Audio).toHaveBeenCalledTimes(1);
  await unmount(page);
  expect(music.pause).toHaveBeenCalledTimes(3);
});

it('keeps later clues out of the opening scene and provides a chapter per stage', async () => {
  const data = load();
  const [params] = await entries();
  const page = mount(Game, { target: document.body, props: { data, params, form: null } });
  flushSync();
  const opening = document.querySelector('#game')!.textContent;
  expect(opening).toContain('Pombo');
  expect(opening).not.toMatch(/Pix-Fantasma|cofre|crachá/);
  expect(data.chapters).toHaveLength(document.querySelectorAll('footer span').length);
  expect(data.chapters.at(-1)).toContain('Pix-Fantasma');
  await unmount(page);
});

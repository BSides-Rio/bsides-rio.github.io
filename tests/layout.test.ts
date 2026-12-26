import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Layout from '../src/routes/+layout.svelte';
import Header from '../src/lib/Header.svelte';
import Home from '../src/routes/+page.svelte';
import { load } from '../src/routes/+page.server.ts';
import * as site from '../src/routes/+layout.ts';
import * as game from '../src/routes/[game=uuid]/+page.ts';
import ui from '../content/ui.json';

const state = vi.hoisted(() => ({
  page: {
    url: new URL('https://bsides.rio.br/contato.html'),
    params: {} as Record<string, string>,
    route: { id: '/[slug]' },
    data: {} as { title?: string; summary?: string },
  },
  navigate: undefined as undefined | ((navigation: { complete: Promise<void> }) => unknown),
  arrived: undefined as undefined | (() => void),
  pageview: vi.fn(),
  answer: vi.fn(),
  asks: false,
}));
vi.mock('../src/lib/analytics.ts', () => ({
  pageview: state.pageview,
  track: vi.fn(),
  answer: state.answer,
  asksConsent: () => state.asks,
}));
vi.mock('$app/state', () => ({ page: state.page }));
vi.mock('$app/navigation', () => ({
  afterNavigate: (fn: () => void) => (state.arrived = fn),
  onNavigate: (fn: typeof state.navigate) => (state.navigate = fn),
}));

const target = document.body;
const children = createRawSnippet(() => ({ render: () => '<main>Test</main>' }));
let mounted: Record<string, unknown> | undefined;
const motion = (reduced: boolean) => vi.stubGlobal('matchMedia', () => ({ matches: reduced }));

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  state.page.params = {};
  state.page.route.id = '/[slug]';
  state.page.data = {};
  state.asks = false;
  localStorage.clear();
  vi.clearAllMocks();
  motion(false);
});
afterEach(async () => {
  if (mounted) await unmount(mounted);
  mounted = undefined;
  target.replaceChildren();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  Reflect.deleteProperty(document, 'startViewTransition');
});

function layout() {
  mounted = mount(Layout, { target, props: { children, data: {}, params: {} } });
  flushSync();
}

describe('Layout', () => {
  it('wraps pages with the header, the skip link, the current page and the footer', () => {
    layout();
    expect(target.querySelector('.site > .skip')).not.toBeNull();
    expect(target.querySelector('#content main')?.textContent).toBe('Test');
    expect(target.querySelector('header [aria-current="page"]')?.getAttribute('href')).toBe(
      '/contato.html',
    );
    expect(target.querySelector('footer small')?.textContent).toBe(ui.copyright);
  });

  it('describes the artwork for link previews', () => {
    layout();
    const meta = (name: string) =>
      document.head.querySelector('meta[property="' + name + '"]')?.getAttribute('content');
    expect(meta('og:image')).toBe('https://bsides.rio.br/images/hekate/og.jpg');
    expect(meta('og:image:alt')).toBe(ui.credit);
  });

  it('tells search engines the address and the summary of each page, except the hidden ones', () => {
    const head = (selector: string) => document.head.querySelector(selector);
    state.page.data = { title: 'Contato', summary: 'Fale com a gente.' };
    layout();
    expect(head('link[rel=canonical]')?.getAttribute('href')).toBe('https://bsides.rio.br/contato.html');
    expect(head('meta[property="og:url"]')?.getAttribute('content')).toBe(
      'https://bsides.rio.br/contato.html',
    );
    expect(head('meta[property="og:title"]')?.getAttribute('content')).toBe('Contato');
    expect(head('meta[name=description]')?.getAttribute('content')).toBe('Fale com a gente.');
    expect(head('meta[property="og:description"]')?.getAttribute('content')).toBe('Fale com a gente.');
  });

  it('falls back to the site description and hides the dead menu button on the page without scripts', () => {
    state.page.route.id = '/404.html';
    layout();
    expect(document.head.querySelector('meta[name=description]')?.getAttribute('content')).toBe(
      ui.description,
    );
    expect(document.head.querySelector('link[rel=canonical]')).toBeNull();
    expect(target.querySelector('#mobile-menu-btn, #mobile-menu')).toBeNull();
    expect(target.querySelectorAll('header nav a')).toHaveLength(ui.navigation.length);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    target.click();
  });

  it('renders the game without the site chrome', () => {
    state.page.params = { game: '58d18099-6a47-418f-8ba2-cb2da6994365' };
    layout();
    expect(document.head.querySelector('link[rel=canonical]')).toBeNull();
    expect(target.querySelector('header')).toBeNull();
    expect(target.querySelector('footer')).toBeNull();
    expect(target.querySelector('main')?.textContent).toBe('Test');
  });

  it('closes the mobile menu after navigating', () => {
    layout();
    const button = target.querySelector<HTMLButtonElement>('#mobile-menu-btn')!;
    button.click();
    flushSync();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(state.pageview).not.toHaveBeenCalled();
    state.arrived!();
    flushSync();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(state.pageview).toHaveBeenCalledOnce();
  });

  it('asks about cookies once, where visits are measured', () => {
    layout();
    expect(target.querySelector('.consent')).toBeNull();
    expect(target.querySelector('footer button')).toBeNull();
    state.asks = true;
    layout();
    expect(target.querySelectorAll('.consent')).toHaveLength(1);
    expect(target.querySelector('.skip + .consent')).not.toBeNull();
    expect(document.activeElement).not.toBe(target.querySelector('.consent'));
    target.querySelector<HTMLButtonElement>('.consent button')!.click();
    flushSync();
    expect(state.answer).toHaveBeenCalledExactlyOnceWith('granted');
    expect(target.querySelector('.consent')).toBeNull();
    expect(document.activeElement?.id).toBe('content');
    expect(target.querySelector('.skip + .consent')).toBeNull();
  });

  it('lets the visitor change the answer from the footer', () => {
    state.asks = true;
    localStorage.setItem('consent', 'granted');
    layout();
    expect(target.querySelector('.consent')).toBeNull();
    const reopen = target.querySelector<HTMLButtonElement>('footer button')!;
    reopen.click();
    flushSync();
    expect(document.activeElement).toBe(target.querySelector('.consent'));
    target.querySelectorAll<HTMLButtonElement>('.consent button')[1].click();
    flushSync();
    expect(state.answer).toHaveBeenCalledExactlyOnceWith('denied');
    expect(target.querySelector('.consent')).toBeNull();
    expect(document.activeElement).toBe(reopen);
  });

  it('skips view transitions when unsupported or when motion is reduced', () => {
    layout();
    const navigation = { complete: Promise.resolve() };
    expect(state.navigate!(navigation)).toBeUndefined();
    Object.assign(document, { startViewTransition: vi.fn() });
    motion(true);
    expect(state.navigate!(navigation)).toBeUndefined();
    expect(document.startViewTransition).not.toHaveBeenCalled();
  });

  it('holds the view transition until the next page is ready', async () => {
    layout();
    let update!: () => Promise<void>;
    Object.assign(document, {
      startViewTransition: vi.fn((callback: typeof update) => (update = callback)),
    });
    let arrive!: () => void;
    const navigation = { complete: new Promise<void>((resolve) => (arrive = resolve)) };
    const started = state.navigate!(navigation) as Promise<void>;
    let finished = false;
    const done = update().then(() => (finished = true));
    await started;
    expect(finished).toBe(false);
    arrive();
    await done;
    expect(finished).toBe(true);
  });
});

describe('Header', () => {
  beforeEach(() => {
    mounted = mount(Header, { target });
    flushSync();
  });
  const button = () => target.querySelector<HTMLButtonElement>('#mobile-menu-btn')!;

  it('marks no page as current by default', () => {
    expect(target.querySelector('[aria-current]')).toBeNull();
    expect(target.querySelectorAll('header nav a')).toHaveLength(ui.navigation.length);
  });

  it('ignores Escape while closed and other keys while open', () => {
    const outside = document.createElement('button');
    target.append(outside);
    outside.focus();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.activeElement).toBe(outside);
    button().click();
    flushSync();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    flushSync();
    expect(button().getAttribute('aria-expanded')).toBe('true');
  });

  it('stays open while the window is resized within the mobile layout', () => {
    button().click();
    flushSync();
    vi.stubGlobal('innerWidth', 860);
    window.dispatchEvent(new Event('resize'));
    flushSync();
    expect(button().getAttribute('aria-expanded')).toBe('true');
    vi.stubGlobal('innerWidth', 861);
    window.dispatchEvent(new Event('resize'));
    flushSync();
    expect(button().getAttribute('aria-expanded')).toBe('false');
  });

  it('toggles with its own button', () => {
    button().click();
    flushSync();
    expect(target.querySelector<HTMLElement>('#mobile-menu')?.inert).toBe(false);
    button().click();
    flushSync();
    expect(button().getAttribute('aria-expanded')).toBe('false');
  });
});

describe('Home', () => {
  const data = load();
  beforeEach(() => {
    vi.useFakeTimers();
    mounted = mount(Home, { target, props: { data, params: {}, form: null } });
    flushSync();
  });

  it('shows the title, the slogan, the date and the artist credit over the artwork', () => {
    expect(document.title).toBe(data.title);
    expect(target.querySelector('h1')?.textContent).toBe('BSides Rio 2027');
    expect(target.querySelector('.slogan')?.textContent).toBe(data.slogan);
    expect(target.querySelector('.when')?.textContent).toBe('20 de março de 2027' + ui.city);
    const credit = target.querySelector<HTMLAnchorElement>('.credit a')!;
    expect(credit.href).toBe(data.artist.url);
    expect(credit.target).toBe('_blank');
    expect(credit.rel).toBe('noopener noreferrer');
    expect(credit.textContent).toContain(data.artist.name);
  });

  it('hints at the secret as the cat is tapped', () => {
    const cat = target.querySelector<HTMLButtonElement>('#mascot')!;
    target.querySelector<HTMLDialogElement>('#secret')!.showModal = vi.fn();
    cat.click();
    flushSync();
    expect(cat.dataset.hint).toBe(data.firstTap);
    cat.click();
    flushSync();
    expect(cat.dataset.hint).toBe(data.secondTap);
    expect(cat.dataset.taps).toBe('2');
  });

  it('lists the news links and every backer group in order', () => {
    expect([...target.querySelectorAll<HTMLAnchorElement>('.news .links a')].map((a) => a.href)).toEqual(
      (data.links ?? []).map((link) => link.url),
    );
    expect([...target.querySelectorAll('.backers h3')].map((h) => h.textContent)).toEqual(
      data.backers.groups.map((group) => group.label),
    );
    expect(target.querySelectorAll('.wall .row')).toHaveLength(data.wall.length);
  });
});

it('prerenders every page and keeps the game under a directory URL', () => {
  expect(site.prerender).toBe(true);
  expect(game.trailingSlash).toBe('always');
});

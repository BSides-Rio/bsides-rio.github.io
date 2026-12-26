import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const client = { init: vi.fn(), capture: vi.fn(), captureException: vi.fn() };
let analytics: typeof import('../src/lib/analytics.ts');

beforeEach(async () => {
  vi.resetModules();
  vi.stubGlobal('location', { hostname: 'bsides.rio.br' });
  analytics = await import('../src/lib/analytics.ts');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('starts with the private settings, then sends events and errors', async () => {
  const { analyticsConfig } = await import('../src/lib/privacy.ts');
  analytics.start('token', async () => client);
  await analytics.track('game_started', { level: 1 });
  const error = new Error('x');
  await analytics.report(error);
  expect(client.init).toHaveBeenCalledExactlyOnceWith('token', analyticsConfig);
  expect(client.capture).toHaveBeenCalledExactlyOnceWith('game_started', { level: 1 });
  expect(client.captureException).toHaveBeenCalledExactlyOnceWith(error);
});

it('loads nothing without a token or away from the published site', async () => {
  const load = vi.fn(async () => client);
  analytics.start('', load);
  vi.stubGlobal('location', { hostname: 'localhost' });
  analytics.start('token', load);
  await analytics.track('game_started');
  await analytics.report(new Error('x'));
  expect(load).not.toHaveBeenCalled();
  expect(client.capture).not.toHaveBeenCalled();
});

it('keeps the site working when the client is blocked', async () => {
  analytics.start('token', () => Promise.reject(new Error('blocked')));
  await expect(analytics.track('game_started')).resolves.toBeUndefined();
  await expect(analytics.report(new Error('x'))).resolves.toBeUndefined();
});

it('waits for the page to load before starting, and reports page errors', async () => {
  const start = vi.fn();
  const report = vi.fn();
  vi.doMock('../src/lib/analytics.ts', () => ({ start, report }));
  const hooks = await import('../src/hooks.client.ts');
  const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
  hooks.init();
  expect(start).not.toHaveBeenCalled();
  dispatchEvent(new Event('load'));
  expect(start).toHaveBeenCalledOnce();
  state.mockReturnValue('complete');
  hooks.init();
  expect(start).toHaveBeenCalledTimes(2);
  const error = new Error('x');
  await hooks.handleError({ error } as never);
  expect(report).toHaveBeenCalledExactlyOnceWith(error);
  vi.doUnmock('../src/lib/analytics.ts');
});

it('loads the slim client by default', async () => {
  vi.doMock('posthog-js/dist/module.slim.js', () => ({ default: client }));
  analytics.start('token');
  await analytics.track('game_won');
  expect(client.capture).toHaveBeenCalledExactlyOnceWith('game_won', undefined);
  vi.doUnmock('posthog-js/dist/module.slim.js');
});

it('measures clicks on sponsors and buttons', async () => {
  const track = vi.fn();
  vi.doMock('../src/lib/analytics.ts', () => ({ track }));
  const { createRawSnippet, mount, unmount } = await import('svelte');
  const { default: Sticker } = await import('../src/lib/Sticker.svelte');
  const { default: NeonLink } = await import('../src/lib/NeonLink.svelte');
  const children = createRawSnippet(() => ({ render: () => '<i>Ir</i>' }));
  const url = 'https://example.com/';
  const target = document.body;
  const mounted = [
    mount(Sticker, { target, props: { name: 'ACME', tier: 'Ouro', url } }),
    mount(Sticker, { target, props: { name: 'Comunidade', url } }),
    mount(Sticker, { target, props: { name: 'Sem link' } }),
    mount(NeonLink, { target, props: { href: url, children } }),
  ];
  target.addEventListener('click', (event) => event.preventDefault());
  for (const element of target.querySelectorAll<HTMLElement>('.sticker, .neon-link')) element.click();
  expect(track.mock.calls).toEqual([
    ['sponsor_link_clicked', { sponsor_name: 'ACME', sponsor_tier: 'Ouro', link_url: url }],
    ['sponsor_link_clicked', { sponsor_name: 'Comunidade', sponsor_tier: undefined, link_url: url }],
    ['cta_link_clicked', { link_url: url, tone: 'green' }],
  ]);
  for (const component of mounted) await unmount(component);
  vi.doUnmock('../src/lib/analytics.ts');
});

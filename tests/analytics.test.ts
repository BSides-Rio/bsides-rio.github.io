import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const client = { init: vi.fn(), capture: vi.fn(), opt_in_capturing: vi.fn(), opt_out_capturing: vi.fn() };
let analytics: typeof import('../src/lib/analytics.ts');

beforeEach(async () => {
  vi.resetModules();
  localStorage.clear();
  vi.stubGlobal('location', {
    hostname: 'bsides.rio.br',
    origin: 'https://bsides.rio.br',
    pathname: '/a.html',
  });
  analytics = await import('../src/lib/analytics.ts');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('starts with the private settings and sends events', async () => {
  const { analyticsConfig } = await import('../src/lib/privacy.ts');
  await analytics.start('token', async () => client);
  await analytics.track('game_started', { level: 1 });
  expect(client.init).toHaveBeenCalledExactlyOnceWith('token', analyticsConfig);
  expect(client.capture).toHaveBeenCalledExactlyOnceWith('game_started', { level: 1 });
});

it('holds events until the client loads, with the address of the page they came from', async () => {
  document.title = 'Primeira';
  const first = analytics.pageview();
  vi.stubGlobal('location', {
    hostname: 'bsides.rio.br',
    origin: 'https://bsides.rio.br',
    pathname: '/b.html',
  });
  document.title = 'Segunda';
  expect(client.capture).not.toHaveBeenCalled();
  await analytics.start('token', async () => client);
  await first;
  expect(client.capture).toHaveBeenCalledExactlyOnceWith('$pageview', {
    $current_url: 'https://bsides.rio.br/a.html',
    $pathname: '/a.html',
    title: 'Primeira',
  });
});

it('leaves cookies off until the visitor answers, then applies the answer at once', async () => {
  await analytics.start('token', async () => client);
  expect(client.opt_in_capturing).not.toHaveBeenCalled();
  expect(client.opt_out_capturing).not.toHaveBeenCalled();
  await analytics.answer('granted');
  expect(localStorage.getItem('consent')).toBe('granted');
  expect(client.opt_in_capturing).toHaveBeenCalledExactlyOnceWith({ captureEventName: false });
  expect(client.opt_out_capturing).not.toHaveBeenCalled();
  sessionStorage.setItem('ph_phc_x_window_id', 'w');
  await analytics.answer('denied');
  expect(localStorage.getItem('consent')).toBe('denied');
  expect(client.opt_out_capturing).toHaveBeenCalledOnce();
  expect(sessionStorage.getItem('ph_phc_x_window_id')).toBeNull();
  expect(client.opt_in_capturing).toHaveBeenCalledOnce();
});

it.each([
  ['granted', 1, 0],
  ['denied', 0, 1],
  ['anything else', 0, 0],
])('restores a saved answer of %s on the next visit', async (saved, accepted, refused) => {
  localStorage.setItem('consent', saved);
  await analytics.start('token', async () => client);
  expect(client.opt_in_capturing).toHaveBeenCalledTimes(accepted);
  expect(client.opt_out_capturing).toHaveBeenCalledTimes(refused);
});

it('remembers the answer even when the client is blocked or refuses it', async () => {
  const waiting = analytics.answer('granted');
  expect(localStorage.getItem('consent')).toBe('granted');
  await analytics.start('token', () => Promise.reject(new Error('blocked')));
  await expect(waiting).resolves.toBeUndefined();
  vi.resetModules();
  analytics = await import('../src/lib/analytics.ts');
  localStorage.clear();
  const refusing = { ...client, opt_out_capturing: vi.fn(() => { throw new Error('broken'); }) }; // prettier-ignore
  await analytics.start('token', async () => refusing);
  await expect(analytics.answer('denied')).resolves.toBeUndefined();
  expect(refusing.opt_out_capturing).toHaveBeenCalledOnce();
  expect(localStorage.getItem('consent')).toBe('denied');
});

it('asks about cookies only where visits are measured', () => {
  expect(analytics.asksConsent('token')).toBe(true);
  expect(analytics.asksConsent('')).toBe(false);
  vi.stubGlobal('navigator', { doNotTrack: '1' });
  expect(analytics.asksConsent('token')).toBe(false);
  vi.stubGlobal('navigator', { globalPrivacyControl: true });
  expect(analytics.asksConsent('token')).toBe(false);
  vi.stubGlobal('navigator', {});
  vi.stubGlobal('location', { hostname: 'localhost' });
  expect(analytics.asksConsent('token')).toBe(false);
});

it('sends only the three campaign tags of the address, read by us', async () => {
  vi.stubGlobal('location', {
    hostname: 'bsides.rio.br',
    origin: 'https://bsides.rio.br',
    pathname: '/',
    search: '?utm_source=instagram&utm_medium=&utm_campaign=cfp&fbclid=click-id&utm_term=x&email=a@b.c',
  });
  await analytics.start('token', async () => client);
  await analytics.pageview();
  expect(client.capture).toHaveBeenCalledExactlyOnceWith('$pageview', {
    $current_url: 'https://bsides.rio.br/',
    $pathname: '/',
    title: document.title,
    utm_source: 'instagram',
    utm_medium: '',
    utm_campaign: 'cfp',
  });
});

it('loads nothing without a token or away from the published site, and forgets a visitor it may no longer measure', async () => {
  const load = vi.fn(async () => client);
  localStorage.setItem('ph_phc_x_posthog', '{}');
  localStorage.setItem('__ph_opt_in_out_phc_x', '1');
  localStorage.setItem('consent', 'granted');
  sessionStorage.setItem('ph_phc_x_window_id', 'w');
  await analytics.start('', load);
  expect(Object.keys(localStorage)).toEqual(['consent']);
  expect(sessionStorage.getItem('ph_phc_x_window_id')).toBeNull();
  vi.stubGlobal('location', { hostname: 'localhost' });
  await analytics.start('token', load);
  await analytics.track('game_started');
  expect(load).not.toHaveBeenCalled();
  expect(client.capture).not.toHaveBeenCalled();
});

const broken = {
  ...client,
  init: vi.fn(() => {
    throw new Error('broken');
  }),
};

it.each([
  ['is blocked', () => Promise.reject(new Error('blocked'))],
  ['fails to start', async () => broken],
])('keeps the site working when the client %s', async (_, load) => {
  await analytics.start('token', load);
  await expect(analytics.track('game_started')).resolves.toBeUndefined();
  expect(client.capture).not.toHaveBeenCalled();
});

it('loads the slim client by default', async () => {
  vi.doMock('posthog-js/dist/module.slim.js', () => ({ default: client }));
  await analytics.start('token');
  await analytics.track('game_won');
  expect(client.capture).toHaveBeenCalledExactlyOnceWith('game_won', undefined);
  vi.doUnmock('posthog-js/dist/module.slim.js');
});

it('waits for the page to load before starting', async () => {
  const start = vi.fn();
  vi.doMock('../src/lib/analytics.ts', () => ({ start }));
  const hooks = await import('../src/hooks.client.ts');
  const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
  hooks.init();
  expect(start).not.toHaveBeenCalled();
  dispatchEvent(new Event('load'));
  expect(start).toHaveBeenCalledOnce();
  state.mockReturnValue('complete');
  hooks.init();
  expect(start).toHaveBeenCalledTimes(2);
  vi.doUnmock('../src/lib/analytics.ts');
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
    mount(NeonLink, { target, props: { href: '/schedule.html', tone: 'amber', children } }),
  ];
  target.addEventListener('click', (event) => event.preventDefault());
  for (const element of target.querySelectorAll<HTMLElement>('.sticker, .neon-link')) element.click();
  expect(track.mock.calls).toEqual([
    ['sponsor_link_clicked', { sponsor_name: 'ACME', sponsor_tier: 'Ouro', link_url: url }],
    ['sponsor_link_clicked', { sponsor_name: 'Comunidade', sponsor_tier: undefined, link_url: url }],
    ['cta_link_clicked', { link_url: url, tone: 'green' }],
    ['cta_link_clicked', { link_url: '/schedule.html', tone: 'amber' }],
  ]);
  const [outside, inside] = target.querySelectorAll<HTMLAnchorElement>('.neon-link');
  expect([outside.target, outside.rel]).toEqual(['_blank', 'noopener noreferrer']);
  expect([inside.target, inside.rel]).toEqual(['', '']);
  for (const component of mounted) await unmount(component);
  vi.doUnmock('../src/lib/analytics.ts');
});

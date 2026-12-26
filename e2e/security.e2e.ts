import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

import ui from '../content/ui.json' with { type: 'json' };

const SITE = 'https://bsides.rio.br';
/** Everything the cookie holds: random ids for the browser and the visit, and the first page seen. */
const cookieContents = [
  '$capture_rate_limit',
  '$client_session_props',
  '$configured_session_timeout_ms',
  '$device_id',
  '$initial_person_info',
  '$last_posthog_reset',
  '$sesid',
  '$user_state',
  'distinct_id',
];
const LOCAL = 'http://127.0.0.1:4173';
const game = readdirSync('build').find((entry) => existsSync(join('build', entry, '__data.json')))!;
const chunks = 'build/_app/immutable/chunks/';
const hasToken = readdirSync(chunks).some((file) => /phc_\w{20}/.test(readFileSync(chunks + file, 'utf8')));

/** Serves the local build under the published address and keeps every analytics request inside the test. */
async function publish(context: BrowserContext) {
  const sent: string[] = [];
  await context.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  await context.route(SITE + '/**', async (route) => {
    const { pathname, search } = new URL(route.request().url());
    await route.fulfill({ response: await route.fetch({ url: LOCAL + pathname + search }) });
  });
  await context.route(/^https?:\/\/([^/?#]+\.)?posthog\.com(?:[/?#:]|$)/, async (route) => {
    const body = route.request().postDataBuffer() ?? Buffer.alloc(0);
    const text = body[0] === 0x1f && body[1] === 0x8b ? gunzipSync(body).toString() : body.toString();
    sent.push(route.request().url() + ' ' + decodeURIComponent(text.replace(/%(?![0-9a-f]{2})/gi, '%25')));
    await route.fulfill({ json: { status: 1 }, headers: { 'access-control-allow-origin': '*' } });
  });
  return sent;
}

const stored = (page: Page) =>
  page.evaluate(() =>
    [document.cookie, ...Object.keys(localStorage), ...Object.keys(sessionStorage)].join(),
  );

test.describe('analytics', () => {
  test.skip(!hasToken, 'the build has no analytics token');

  test('counts visits without cookies, storage, ad identifiers or the unlisted game address', async ({
    page,
    context,
  }) => {
    const sent = await publish(context);
    const all = () => sent.join('\n');
    await page.goto(`${SITE}/contato.html?email=someone@example.com&fbclid=click-id&utm_source=instagram`);
    await expect.poll(all, { timeout: 15000 }).toContain('"$pathname":"/contato.html"');
    await expect(page.locator('.consent')).toBeVisible();
    await page.locator('footer a[href="/privacidade.html"]').click();
    await expect.poll(all, { timeout: 15000 }).toContain('"$pathname":"/privacidade.html"');
    await page.goto(`${SITE}/${game}/`);
    await page.locator('button.action').click();
    await expect.poll(all, { timeout: 15000 }).toContain('game_started');
    expect(all()).toContain('/[game]');
    expect(all()).toContain('"utm_source":"instagram"');
    expect(all()).toContain('"$cookieless_mode":true');
    expect(all()).not.toContain(game);
    expect(all()).not.toContain('someone@example.com');
    expect(all()).not.toContain('click-id');
    expect(all()).not.toMatch(/\$autocapture|\$snapshot|\$identify|\$exception|\$screen_width|\$referrer/);
    expect(all().match(/"event":"\$pageview"/g)).toHaveLength(3);
    expect(new Set(sent.map((request) => new URL(request.split(' ')[0]).host))).toEqual(
      new Set(['us.i.posthog.com']),
    );
    expect(await context.cookies()).toEqual([]);
    expect(await stored(page)).not.toMatch(/ph_|posthog|consent/i);
  });

  test('sets a cookie only after the visitor accepts, and removes it when they change their mind', async ({
    page,
    context,
  }) => {
    const sent = await publish(context);
    const all = () => sent.join('\n');
    await page.goto(`${SITE}/?fbclid=click-id`);
    await expect.poll(all, { timeout: 15000 }).toContain('"$pathname":"/"');
    expect(await context.cookies()).toEqual([]);
    await page.getByRole('button', { name: ui.consent.accept }).click();
    await expect(page.locator('.consent')).toHaveCount(0);
    await expect.poll(() => context.cookies(), { timeout: 15000 }).toHaveLength(1);
    const [cookie] = await context.cookies();
    expect(cookie).toMatchObject({ domain: 'bsides.rio.br', secure: true, sameSite: 'Lax' });
    expect(cookie.expires - Date.now() / 1000).toBeLessThan(181 * 86400);

    sent.length = 0;
    await page.locator('footer a[href="/privacidade.html"]').click();
    await expect.poll(all, { timeout: 15000 }).toContain('"$pathname":"/privacidade.html"');
    expect(all()).not.toContain('$posthog_cookieless');
    expect(all()).toMatch(/"\$session_id":"\w/);
    expect(all()).not.toMatch(/click-id|"\$set|referr|\$session_entry|\$initial_|\$identify|\$opt_in/);
    const held = decodeURIComponent((await context.cookies())[0].value);
    expect(cookieContents).toEqual(expect.arrayContaining(Object.keys(JSON.parse(held))));
    expect(held).not.toContain('click-id');

    await page.reload();
    await expect(page.locator('footer button')).toBeVisible();
    await expect(page.locator('.consent')).toHaveCount(0);
    await page.locator('footer button').click();
    await expect(page.locator('.consent')).toBeFocused();
    sent.length = 0;
    await page.getByRole('button', { name: ui.consent.deny }).click();
    await expect(page.locator('footer button')).toBeFocused();
    await expect.poll(() => context.cookies()).toEqual([]);
    await page.locator('footer a[href="/privacidade.html"]').click();
    await expect.poll(all, { timeout: 15000 }).toContain('"distinct_id":"$posthog_cookieless"');
    const afterRefusal = all().slice(all().indexOf('"distinct_id":"$posthog_cookieless"'));
    expect(afterRefusal).not.toMatch(/\$session_id":"\w|\$window_id":"\w|\$device_id":"\w/);
    expect(await stored(page)).not.toMatch(/_posthog|window_id/);
  });

  test('keeps counting without cookies after the visitor refuses, and does not ask again', async ({
    page,
    context,
  }) => {
    const sent = await publish(context);
    const all = () => sent.join('\n');
    await page.goto(SITE + '/');
    await page.getByRole('button', { name: ui.consent.deny }).click();
    await page.goto(SITE + '/contato.html');
    await expect.poll(all, { timeout: 15000 }).toContain('"$pathname":"/contato.html"');
    await expect(page.locator('.consent')).toHaveCount(0);
    expect(all()).not.toMatch(/"distinct_id":"(?!\$posthog_cookieless)/);
    expect(await context.cookies()).toEqual([]);
    expect(await stored(page)).not.toMatch(/_posthog|window_id/);
  });

  test('shows a small banner that is accessible, fits the screen and hides no control', async ({
    page,
    context,
  }) => {
    await publish(context);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(SITE + '/');
    const banner = page.locator('.consent');
    await expect(banner).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(
      violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(' | ')}`),
    ).toEqual([]);
    const view = page.viewportSize()!;
    const box = (await banner.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(view.width);
    expect(box.y + box.height).toBeLessThanOrEqual(view.height);
    expect(box.x + box.width / 2).toBeGreaterThan(view.width / 2 - 1);
    expect(box.height).toBeLessThan(view.height / 2);
    const [accept, deny] = await Promise.all(
      [ui.consent.accept, ui.consent.deny].map(
        async (name) => (await page.getByRole('button', { name }).boundingBox())!,
      ),
    );
    expect(accept.height).toBeGreaterThanOrEqual(44);
    expect([deny.width, deny.height]).toEqual([accept.width, accept.height]);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.locator('footer button').click({ timeout: 3000 });
    await page.locator('footer a[href="/privacidade.html"]').click({ timeout: 3000 });
    await expect(page).toHaveURL(/privacidade/);
  });

  for (const signal of ['doNotTrack', 'globalPrivacyControl'] as const) {
    test(`sends nothing when the visitor turns on ${signal}`, async ({ page, context }) => {
      const sent = await publish(context);
      await context.addInitScript(
        (name) =>
          Object.defineProperty(navigator, name, { get: () => (name === 'doNotTrack' ? '1' : true) }),
        signal,
      );
      await page.goto(SITE + '/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);
      expect(sent).toEqual([]);
      await expect(page.locator('.consent, footer button')).toHaveCount(0);
    });
  }
});

test('ships analytics whenever the build was given a token', () => {
  test.skip(!process.env.PUBLIC_POSTHOG_PROJECT_TOKEN, 'this environment has no token');
  expect(hasToken).toBe(true);
});

test('sends nothing outside the published site', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith(LOCAL) && !request.url().startsWith('data:'))
      external.push(request.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  expect(external).toEqual([]);
  await expect(page.locator('.consent, footer button')).toHaveCount(0);
});

test('blocks injected scripts, foreign connections and unsafe HTML', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const script = document.createElement('div');
    let unsafeHtml = 'allowed';
    try {
      script.innerHTML = '<img src=x onerror=alert(1)>';
    } catch {
      unsafeHtml = 'blocked';
    }
    const connection = await fetch('https://example.com/').then(
      () => 'allowed',
      () => 'blocked',
    );
    const violations: string[] = [];
    addEventListener('securitypolicyviolation', (event) => violations.push(event.effectiveDirective));
    try {
      const link = document.createElement('a');
      link.setAttribute('onclick', 'window.injected = true');
      link.click();
    } catch {
      violations.push('refused');
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
    return { unsafeHtml, connection, injected: 'injected' in window, violations };
  });
  expect(result).toMatchObject({ unsafeHtml: 'blocked', connection: 'blocked', injected: false });
  expect(result.violations.length).toBeGreaterThan(0);
});

test('shares only the origin with other sites and nothing from the game', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'strict-origin');
  await page.goto(`/${game}/`);
  await expect(page.locator('meta[name="referrer"]').last()).toHaveAttribute('content', 'no-referrer');
});

test('isolates every link that opens a new tab', async ({ page }) => {
  await page.goto('/');
  for (const link of await page.locator('a[target="_blank"]').all())
    await expect(link).toHaveAttribute('rel', /noopener/);
});

test('loads third-party files in the archived editions only with an integrity hash', async ({ page }) => {
  const external = /<(?:link|script)\b[^>]*\b(?:href|src)="https?:\/\/[^>]*>/g;
  const pages = readdirSync('build', { recursive: true }).filter(
    (file): file is string => typeof file === 'string' && /^202[56]\/.*\.html$/.test(file),
  );
  expect(pages.length).toBeGreaterThan(40);
  for (const file of pages)
    for (const [tag] of readFileSync(join('build', file), 'utf8').matchAll(external))
      expect(tag, file).toMatch(/integrity="?sha384-[^"]+"? crossorigin="?anonymous/);
  await page.goto('/2026/');
  const rules = await page.evaluate(
    () => [...document.styleSheets].find((sheet) => sheet.href?.includes('jsdelivr'))?.cssRules.length,
  );
  expect(rules).toBeGreaterThan(1000);
});

import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const SITE = 'https://bsides.rio.br';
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
  await context.route(/posthog\.com/, async (route) => {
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

  test('counts visits without cookies, storage or the unlisted game address', async ({ page, context }) => {
    const sent = await publish(context);
    await page.goto(`${SITE}/contato.html?email=someone@example.com`);
    await expect.poll(() => sent.join(), { timeout: 15000 }).toContain('$pageview');
    await page.goto(`${SITE}/${game}/`);
    await page.locator('button.action').click();
    await expect.poll(() => sent.join(), { timeout: 15000 }).toContain('game_started');
    const everything = sent.join('\n');
    expect(everything).toContain('/[game]');
    expect(everything).not.toContain(game);
    expect(everything).not.toContain('someone@example.com');
    expect(everything).not.toMatch(/\$autocapture|\$snapshot|\$identify|\$screen_width/);
    expect(new Set(sent.map((request) => new URL(request.split(' ')[0]).host))).toEqual(
      new Set(['us.i.posthog.com']),
    );
    expect(await context.cookies()).toEqual([]);
    expect(await stored(page)).not.toMatch(/ph_|posthog/i);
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
    });
  }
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

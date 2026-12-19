import { expect, test, type Page } from '@playwright/test';

const pages = [
  ['/', 'BSides Rio 2027'],
  ['/schedule.html', 'Agenda'],
  ['/speakers.html', 'Palestrantes'],
  ['/contato.html', 'Contato'],
  ['/codigo-de-conduta.html', 'Código de Conduta'],
  ['/404.html', 'Sinal perdido'],
] as const;

/** Collects script errors and failed requests while a page is in use. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('requestfailed', (request) => problems.push('failed ' + request.url()));
  return problems;
}

/** Waits for Svelte to hydrate: the parallax action has published its first values. */
const hydrated = (page: Page) => page.locator('[style*="--mx"]').first().waitFor({ state: 'attached' });

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [path, heading] of pages) {
  test(`${path} renders without errors, broken images or sideways scroll`, async ({ page }) => {
    const problems = watch(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(heading, { ignoreCase: true });
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.images]
            .filter((image) => !image.complete || !image.naturalWidth)
            .map((image) => image.src),
        ),
      )
      .toEqual([]);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test.describe('home', () => {
  test.beforeEach(({ page }) => page.goto('/'));

  test('frames the artwork from the Cristo to the cat in the first screen on desktop, texts on top', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'phones slide across the artwork instead');
    const stage = (await page.locator('.hero .stage').boundingBox())!;
    const frame = (await page.locator('.hero .frame').boundingBox())!;
    const { width, height } = page.viewportSize()!;
    expect(stage.width).toBeCloseTo(width, 0);
    expect(stage.y + stage.height).toBeCloseTo(height, 0);
    expect(frame.height).toBeCloseTo(stage.height, 0);
    expect(frame.width / frame.height).toBeCloseTo(0.96, 2);
    expect(frame.x + frame.width / 2).toBeCloseTo(width / 2, 0);
    await expect(page.locator('.hero .layer img')).toHaveCount(4);
    for (const text of ['.title-card h1', '.title-card .slogan', '.title-card .when', '.credit a']) {
      await expect(page.locator(text)).toBeInViewport({ ratio: 1 });
      const box = (await page.locator(text).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(frame.x);
      expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
    }
    await expect(page.locator('.title-card .when b')).toHaveText('20 de março de 2027');
    for (const spot of ['.fx.eye', '.fx.bulb', '.fx.holo']) {
      await expect(page.locator('.hero ' + spot).first()).toBeInViewport({ ratio: 0.9 });
    }
    await expect(page.locator('.hero .stage')).toHaveCSS('position', 'relative');
  });

  test('fills the phone screen with the artwork and slides across it on scroll', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'desktop shows the artwork at once');
    const stage = (await page.locator('.hero .stage').boundingBox())!;
    const frame = (await page.locator('.hero .frame').boundingBox())!;
    expect(frame.width).toBeCloseTo(stage.width, 0);
    expect(frame.height).toBeCloseTo(stage.height, 0);
    await expect(page.locator('.title-card h1')).toBeInViewport({ ratio: 1 });
    const progress = () =>
      page.evaluate(() =>
        parseFloat(document.querySelector<HTMLElement>('.hero')!.style.getPropertyValue('--p')),
      );
    expect(await progress()).toBe(0);
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.hero')!.scrollHeight));
    await expect.poll(progress).toBe(1);
    await expect(page.locator('.title-card')).toHaveCSS('opacity', '0');
  });

  test('keeps still when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(200);
    const style = await page.evaluate(
      () => document.querySelector<HTMLElement>('.hero')!.getAttribute('style') ?? '',
    );
    expect(style).not.toContain('--p');
    await expect(page.locator('.hero .stage')).toHaveCSS('position', 'relative');
  });

  test('reveals the secret after three taps on the cat and closes it again', async ({ page }) => {
    const cat = page.locator('#mascot');
    const secret = page.locator('#secret');
    await hydrated(page);
    await cat.dispatchEvent('click');
    await expect(cat).toHaveAttribute('data-taps', '1');
    await expect(secret).toBeHidden();
    await cat.dispatchEvent('click');
    await cat.dispatchEvent('click');
    await expect(secret).toBeVisible();
    await expect(secret.locator('code')).toHaveText(/^BSIDESRJ\{.+\}$/);
    await secret.getByRole('button').click();
    await expect(secret).toBeHidden();
  });

  test('counts down to the event', async ({ page }) => {
    const timer = page.getByRole('timer');
    await timer.scrollIntoViewIfNeeded();
    await expect(timer.locator('b')).toHaveCount(4);
    const seconds = timer.locator('b').last();
    const before = await seconds.textContent();
    await expect(seconds).not.toHaveText(before!, { timeout: 3000 });
  });

  test('lists sponsors by tier, then the producer and the communities, all opening in a new tab', async ({
    page,
  }) => {
    const wall = page.locator('.backers');
    await wall.scrollIntoViewIfNeeded();
    await expect(wall.locator('h3')).toHaveText([
      'Patrocinadores confirmados',
      'Produção',
      'Comunidades apoiadoras',
    ]);
    const sponsors = wall.locator('.group').first();
    await expect(sponsors.locator('.sticker small')).toHaveText(['Cota Ouro', 'Cota Prata']);
    const gold = (await sponsors.getByRole('link', { name: /Vortex/ }).boundingBox())!;
    const silver = (await sponsors.getByRole('link', { name: /BugHunt/ }).boundingBox())!;
    expect(silver.y).toBeGreaterThan(gold.y + gold.height - 20);
    expect(gold.width).toBeGreaterThan(silver.width);
    const links = wall.locator('a.sticker');
    expect(await links.count()).toBeGreaterThanOrEqual(7);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(link).toHaveAttribute('href', /^https:\/\//);
    }
  });
});

test.describe('navigation', () => {
  test('moves between pages and marks the current one', async ({ page, isMobile }) => {
    await page.goto('/');
    await hydrated(page);
    const menu = isMobile ? page.locator('#mobile-menu') : page.locator('header nav');
    if (isMobile) {
      await expect(menu).toHaveAttribute('inert', '');
      await page.locator('#mobile-menu-btn').click();
      await expect(menu).not.toHaveAttribute('inert', '');
    }
    await menu.getByRole('link', { name: 'Agenda' }).click();
    await expect(page).toHaveURL(/\/schedule\.html$/);
    await expect(page.locator('h1')).toHaveText('Agenda');
    await expect(menu.locator('[aria-current="page"]')).toHaveText('Agenda');
    if (isMobile) await expect(page.locator('#mobile-menu-btn')).toHaveAttribute('aria-expanded', 'false');
    await page.locator('header .brand').click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('closes the phone menu with Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the menu button only exists on small screens');
    await page.goto('/contato.html');
    await hydrated(page);
    const button = page.locator('#mobile-menu-btn');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('offers a skip link to keyboard users', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard navigation');
    await page.goto('/speakers.html');
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip');
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#conteudo$/);
  });

  test('keeps the archive buttons on one line and opens the 2026 archive', async ({ page, isMobile }) => {
    await page.goto('/speakers.html');
    const buttons = page.locator('.section-links a');
    await expect(buttons).toHaveCount(2);
    const [first, second] = await Promise.all([buttons.nth(0).boundingBox(), buttons.nth(1).boundingBox()]);
    if (!isMobile) expect(second!.y).toBe(first!.y);
    const title = (await page.locator('h1').boundingBox())!;
    const lineHeight = await page
      .locator('h1')
      .evaluate((h1) => parseFloat(getComputedStyle(h1).lineHeight));
    expect(title.height).toBeLessThan(lineHeight * 1.5);
    await buttons.first().click();
    await expect(page).toHaveURL(/\/2026\/speakers\.html$/);
  });

  test('shows the lost signal page with a way back', async ({ page }) => {
    await page.goto('/404.html');
    await expect(page.locator('h1')).toHaveText('Sinal perdido');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await page.locator('.lost nav a').first().click();
    await expect(page).toHaveURL(/\/$/);
  });
});

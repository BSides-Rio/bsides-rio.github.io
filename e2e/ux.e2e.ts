import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = [
  '/',
  '/schedule.html',
  '/speakers.html',
  '/contato.html',
  '/codigo-de-conduta.html',
  '/privacidade.html',
  '/404.html',
];
const MINIMUM_TARGET = 44;
const HOME_BUDGET_IN_KILOBYTES = 600;

const waitForHydration = (page: Page) =>
  page.locator('[style*="--pointer-x"]').first().waitFor({ state: 'attached' });

for (const path of pages) {
  test.describe(path, () => {
    test('has no WCAG 2.1 AA violations', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(
        violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(' | ')}`),
      ).toEqual([]);
    });

    test('offers comfortable targets for fingers', async ({ page }) => {
      await page.goto(path);
      const small = await page.evaluate((minimum) => {
        const insideText = (element: Element) => element.closest('p, li') && !element.closest('.credit');
        return [...document.querySelectorAll('a, button')]
          .filter(
            (element) => !insideText(element) && element.checkVisibility({ visibilityProperty: true }),
          )
          .map((element) => ({ element, box: element.getBoundingClientRect() }))
          .filter(({ box }) => box.height < minimum - 0.5)
          .map(({ element, box }) => `${element.textContent?.trim()} ${Math.round(box.height)}px`);
      }, MINIMUM_TARGET);
      expect(small).toEqual([]);
    });

    test('has one main heading, one main region and a language', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.locator('html')).toHaveAttribute('lang', /^pt/);
    });
  });
}

test('shows where the keyboard focus is on every stop of the home page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard navigation');
  await page.goto('/');
  await waitForHydration(page);
  const stops = new Set<string>();
  for (let step = 0; step < 12; step++) {
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const element = document.activeElement!;
      const { outlineStyle, outlineWidth } = getComputedStyle(element);
      return {
        name: element.getAttribute('aria-label') || element.textContent!.trim() || element.className,
        visible: outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2,
      };
    });
    expect(focus.visible, `no focus ring on ${focus.name}`).toBe(true);
    stops.add(focus.name);
  }
  expect(stops.size).toBeGreaterThan(8);
});

test('opens the secret with the keyboard, closes it with Escape and returns the focus', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'keyboard navigation');
  await page.goto('/');
  await waitForHydration(page);
  const cat = page.locator('#mascot');
  await cat.focus();
  for (let press = 0; press < 3; press++) await page.keyboard.press('Enter');
  await expect(page.locator('#secret')).toBeVisible();
  await expect(page.locator('#secret button')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#secret')).toBeHidden();
  await expect(cat).toBeFocused();
});

test('stops every light when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const running = await page.evaluate(
    () => document.getAnimations().filter((animation) => animation.playState === 'running').length,
  );
  expect(running).toBe(0);
});

test('pauses the lights once the artwork leaves the screen', async ({ page }) => {
  await page.goto('/');
  await waitForHydration(page);
  const running = () =>
    page.evaluate(
      () =>
        document
          .querySelector('.stage')!
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === 'running').length,
    );
  expect(await running()).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(running).toBe(0);
});

test('keeps the home page within its download budget', async ({ page }) => {
  const sizes: Promise<number>[] = [];
  page.on('requestfinished', (request) =>
    sizes.push(request.sizes().then(({ responseBodySize }) => responseBodySize)),
  );
  await page.goto('/', { waitUntil: 'networkidle' });
  const total = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0) / 1024;
  expect(total).toBeGreaterThan(200);
  expect(total).toBeLessThan(HOME_BUDGET_IN_KILOBYTES);
});

test('does not move the content while the home page loads', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const shift = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) total += (entry as unknown as { value: number }).value;
        }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => resolve(total), 500);
      }),
  );
  expect(shift).toBeLessThan(0.1);
});

test('downloads each logo only when it enters the screen', async ({ page }) => {
  const logos = new Set<string>();
  page.on('request', (request) => {
    if (request.url().includes('/images/backers/')) logos.add(request.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await waitForHydration(page);
  expect(logos.size).toBe(0);
  const stickers = page.locator('.backers .sticker:not(:has(strong))');
  const total = await stickers.count();
  await stickers.first().scrollIntoViewIfNeeded();
  await expect(stickers.first().locator('img')).toBeVisible();
  expect(logos.size).toBeLessThan(total);
  for (const sticker of await stickers.all()) {
    await sticker.scrollIntoViewIfNeeded();
    await expect(sticker.locator('img')).toHaveJSProperty('complete', true);
  }
  expect(logos.size).toBe(total);
});

test('still shows the logos without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.backers .sticker img').first()).toBeVisible();
  await context.close();
});

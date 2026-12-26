import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const pages = [
  '/',
  '/schedule.html',
  '/speakers.html',
  '/contato.html',
  '/codigo-de-conduta.html',
  '/privacidade.html',
  '/404.html',
];
const viewports = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
] as const;
const LAYERS = ['sky', 'street', 'facade', 'hero'];

test('draws the artwork in AVIF, in order and perfectly aligned', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  const images = await page.locator('.hero .layer:not(.sky) img, .hero .sky img').evaluateAll((nodes) =>
    (nodes as HTMLImageElement[]).map((image) => {
      const { x, y, width, height } = image.getBoundingClientRect();
      return {
        file: image.currentSrc.split('/').pop()!,
        loaded: image.naturalWidth > 0,
        box: [x, y, width, height].map(Math.round).join(),
      };
    }),
  );
  expect(images.map(({ file }) => file.replace(/(-640)?\.avif$/, ''))).toEqual(LAYERS);
  expect(images.every(({ loaded }) => loaded)).toBe(true);
  const inFrontOfSky = images.slice(1).map(({ box }) => box);
  expect(new Set(inFrontOfSky).size).toBe(1);
});

test('keeps a WebP copy of every layer that older browsers can open', async ({ page }) => {
  await page.goto('/');
  const widths = await page.evaluate(
    (layers) =>
      Promise.all(
        layers.map(async (layer) => {
          const image = new Image();
          image.src = `/images/hekate/${layer}.webp`;
          await image.decode();
          return image.naturalWidth;
        }),
      ),
    LAYERS,
  );
  expect(widths).toEqual([1129, 1129, 1129, 1129]);
});

test('loads the title, handwriting and clock fonts', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('timer').scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.fonts]
          .filter((font) => font.status === 'loaded')
          .map((font) => font.family)
          .sort(),
      ),
    )
    .toEqual(['Anton', 'Marker', 'Orbitron']);
});

test('shows the slogan of this edition on the poster and on the wall', async ({ page }) => {
  await page.goto('/');
  const slogan = /^slogan: (.+)$/m.exec(readFileSync('content/home.md', 'utf8'))![1];
  await expect(page.locator('.slogan')).toHaveText(slogan);
  await expect(page.locator('.wall')).toContainText(slogan.split(' ').join(' → '));
});

test('points link previews at a sharing image with the declared size', async ({ page }) => {
  await page.goto('/');
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  const size = await page.evaluate(async (source) => {
    const preview = new Image();
    preview.src = source;
    await preview.decode();
    return [preview.naturalWidth, preview.naturalHeight];
  }, new URL(image!).pathname);
  expect(size).toEqual([1200, 630]);
});

test.describe('layout', () => {
  test.skip(({ isMobile }) => isMobile, 'sets its own viewports');

  for (const [width, height] of viewports) {
    test(`fits ${width}x${height} on every page`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const path of pages) {
        await page.goto(path);
        const problems = await page.evaluate(() => {
          const limit = document.documentElement.clientWidth;
          const found: string[] = [];
          if (document.documentElement.scrollWidth > limit) found.push('sideways scroll');
          for (const element of document.querySelectorAll('h1, .copy, .slogan, .neon-link, .credit a')) {
            const { left, right } = element.getBoundingClientRect();
            if (left < -1 || right > limit + 1)
              found.push(`${element.className || element.tagName} cut off`);
          }
          return found;
        });
        expect(problems, path).toEqual([]);
      }
    });

    test(`keeps the title clear of the slogan and the credit at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/', { waitUntil: 'networkidle' });
      const boxes = await Promise.all(
        ['h1', '.slogan', '.credit'].map((selector) => page.locator(`.hero ${selector}`).boundingBox()),
      );
      for (const [index, first] of boxes.entries()) {
        for (const second of boxes.slice(index + 1)) {
          const apart =
            first!.x + first!.width <= second!.x ||
            second!.x + second!.width <= first!.x ||
            first!.y + first!.height <= second!.y ||
            second!.y + second!.height <= first!.y;
          expect(apart).toBe(true);
        }
      }
    });
  }
});

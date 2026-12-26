import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ART_WIDTH, layers, layerSource, layerSourceSet, SMALL_WIDTH } from '../src/lib/art.ts';
import { readPage } from '../src/lib/server/content.ts';

const KILOBYTE = 1024;
const directory = 'static/images/hekate/';
const weight = (files: string[]) =>
  files.reduce((total, file) => total + statSync('static' + file).size, 0) / KILOBYTE;

describe('artwork sources', () => {
  it('names each file by layer, size and format', () => {
    expect(layerSource('hero', 'webp')).toBe('/images/hekate/hero.webp');
    expect(layerSource('sky', 'avif', '-640')).toBe('/images/hekate/sky-640.avif');
    expect(layerSourceSet('hero', 'avif')).toBe(
      '/images/hekate/hero-640.avif 640w, /images/hekate/hero.avif 1129w',
    );
  });

  it.each(['avif', 'webp'] as const)('stays within the download budget in %s', (format) => {
    const full = layers.map(({ name }) => layerSource(name, format));
    const small = layers.map(({ name }) => layerSource(name, format, `-${SMALL_WIDTH}`));
    expect(weight(full)).toBeLessThan(330);
    expect(weight(small)).toBeLessThan(160);
  });

  it('publishes no image outside the source sets, the backdrop and the sharing card', () => {
    const used = layers.flatMap(({ name }) =>
      (['avif', 'webp'] as const).flatMap((format) => [
        layerSource(name, format),
        layerSource(name, format, `-${SMALL_WIDTH}`),
      ]),
    );
    expect(readdirSync(directory).sort()).toEqual(
      [...used.map((file) => file.split('/').pop()), 'backdrop.webp', 'og.jpg'].sort(),
    );
    expect(ART_WIDTH).toBeGreaterThan(SMALL_WIDTH);
  });
});

it('animates the lights only with properties that do not repaint the layout', () => {
  const source = readFileSync('src/lib/SceneFx.svelte', 'utf8');
  const keyframes = source.slice(source.indexOf('@keyframes'));
  const animated = new Set([...keyframes.matchAll(/^\s+([a-z-]+):/gm)].map(([, property]) => property));
  expect([...animated].sort()).toEqual(['filter', 'opacity', 'transform']);
});

it('repeats the slogan on the painted wall', () => {
  const home = readPage<{ slogan: string; wall: string[] }>(readFileSync('content/home.md', 'utf8'));
  expect(home.slogan).toBe('Hacking gera hacking');
  expect(home.wall).toContain(home.slogan);
});

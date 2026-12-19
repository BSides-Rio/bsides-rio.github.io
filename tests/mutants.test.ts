import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { advance, goals, move, newGame, playerY, step, type Game } from '../src/lib/game/engine.ts';
import {
  WHOLE_ART,
  ART_HEIGHT,
  ART_WIDTH,
  effects,
  framingProperties,
  layers,
  place,
  spots,
} from '../src/lib/art.ts';
import { parallax } from '../src/lib/parallax.ts';
import { pauseOffscreen } from '../src/lib/visibility.ts';
import { readPage } from '../src/lib/server/content.ts';
import { match, params } from '../src/params.ts';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

function runningGameAtLevel(level = 0) {
  const game = newGame();
  advance(game);
  game.level = level;
  game.recovered = goals.slice(0, level).reduce((sum, coins) => sum + coins, 0);
  return game;
}
const drop = (game: Game, x: number, y: number, trap = false) => {
  const item = { id: ++game.serial, x, y, trap };
  game.drops.push(item);
  return item;
};

describe('arcade engine details', () => {
  it('starts without feedback and wins exactly when the kick ends', () => {
    const game = newGame();
    expect(game.feedback).toBe('');
    game.phase = 'kick';
    step(game, 1.65);
    expect(game.phase).toBe('won');
  });

  it('faces the direction of the last move and keeps it when standing still', () => {
    const game = runningGameAtLevel();
    move(game, 200);
    expect(game.facing).toBe(1);
    move(game, 60);
    expect(game.facing).toBe(-1);
    move(game, 60);
    expect(game.facing).toBe(-1);
  });

  it('fades the hit flash down to zero', () => {
    const game = runningGameAtLevel();
    game.flash = 0.38;
    step(game, 0.1);
    expect(game.flash).toBeCloseTo(0.28, 10);
    step(game, 0.4);
    expect(game.flash).toBe(0);
  });

  it('swings the boss with the stage pace and feints only at the last stop', () => {
    const calm = runningGameAtLevel(0);
    step(calm, 0.1);
    expect(calm.angle).toBeCloseTo(0.1 * 1.85 * 0.9, 10);
    expect(calm.boss).toBeCloseTo(120 + 93 * Math.sin(0.1 * 1.85 * 0.9), 10);
    const last = runningGameAtLevel(4);
    step(last, 0.1);
    const angle = 0.1 * 3.1 * 0.9;
    expect(last.angle).toBeCloseTo(angle, 10);
    expect(last.boss).toBeCloseTo(120 + 93 * Math.sin(angle + 0.5 * Math.sin(0.4)), 10);
  });

  it('drops on the beat, on a steady interval outside Madureira', () => {
    const game = runningGameAtLevel(0);
    game.nextDrop = 0.5;
    step(game, 0.5);
    expect(game.drops).toHaveLength(1);
    expect(game.nextDrop - game.time).toBeCloseTo(0.83, 10);
  });

  it('only sets a trap below the trap chance of the stage', () => {
    const game = runningGameAtLevel(0);
    game.serial = 4;
    game.nextDrop = 0;
    step(game, 0.01, () => 0.38);
    expect(game.drops.at(-1)?.trap).toBe(false);
    game.serial = 4;
    game.nextDrop = 0;
    step(game, 0.01, () => 0.3799);
    expect(game.drops.at(-1)?.trap).toBe(true);
  });

  it('drifts drops with the sea breeze at the beach', () => {
    const game = runningGameAtLevel(2);
    const coin = drop(game, 120, 80);
    step(game, 0.05);
    expect(coin.x).toBeCloseTo(120 + 0.05 * Math.sin(0.15) * 35, 10);
  });

  it('catches a drop on the edge of the basket and misses one beside it', () => {
    const game = runningGameAtLevel();
    drop(game, game.player + 23, playerY + 17);
    step(game, 0);
    expect(game.recovered).toBe(1);
    expect(game.feedback).toBe('+100');
    drop(game, game.player + 50, playerY);
    step(game, 0);
    expect(game.recovered).toBe(1);
  });

  it('explains each hit: shield, lost life or points', () => {
    const game = runningGameAtLevel();
    game.shielded = true;
    drop(game, game.player, playerY, true);
    step(game, 0);
    expect(game.feedback).toBe('shield');
    drop(game, game.player, playerY, true);
    step(game, 0);
    expect(game.feedback).toBe('−1 ♥');
  });

  it('keeps other drops falling after a catch and clears the screen when the stage ends', () => {
    const game = runningGameAtLevel();
    drop(game, game.player, playerY);
    const falling = drop(game, 20, 100);
    step(game, 0);
    expect(game.drops).toEqual([falling]);
    game.recovered = goals[0] - 1;
    drop(game, game.player, playerY);
    step(game, 0);
    expect(game.phase).toBe('cleared');
    expect(game.drops).toEqual([]);
  });

  it('breaks the streak only when a coin goes past the ground', () => {
    const game = runningGameAtLevel();
    game.streak = 3;
    const grounded = drop(game, 20, 355);
    drop(game, 20, 200);
    drop(game, 20, 380, true);
    step(game, 0);
    expect(game.streak).toBe(3);
    expect(game.drops).toContain(grounded);
    expect(game.drops).toHaveLength(2);
    drop(game, 20, 355.5);
    step(game, 0);
    expect(game.streak).toBe(0);
  });
});

describe('artwork map', () => {
  it('frames the whole artwork by default', () => {
    expect(WHOLE_ART).toEqual([0, 0, ART_WIDTH, ART_HEIGHT]);
    expect(place(WHOLE_ART)).toBe('left:0%;top:0%;width:100%;height:100%');
    expect(framingProperties('from', WHOLE_ART)).toBe(
      '--from-x:0;--from-y:0;--from-width:1129;--from-height:1600;',
    );
  });

  it('keeps every effect and focus area inside the artwork and styled', () => {
    const styles = readFileSync('src/lib/SceneFx.svelte', 'utf8');
    const names = layers.map((layer) => layer.name);
    for (const effect of effects) {
      expect(effect.kind).not.toBe('');
      for (const name of effect.kind.split(' ')) expect(styles).toContain('.' + name);
      expect(names).toContain(effect.layer);
    }
    for (const [x, y, w, h, ...rest] of [
      ...effects.map((effect) => effect.rect),
      ...Object.values(spots),
    ]) {
      expect(rest).toEqual([]);
      expect(w).toBeGreaterThan(0);
      expect(h).toBeGreaterThan(0);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(ART_WIDTH);
      expect(y + h).toBeLessThanOrEqual(ART_HEIGHT);
    }
  });
});

function motion(reduced = false) {
  const query = { matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const media = vi.fn(() => query);
  vi.stubGlobal('matchMedia', media);
  return { query, media };
}
function stage(rect: DOMRect, width = 1000, height = 800) {
  vi.useFakeTimers();
  vi.stubGlobal('innerWidth', width);
  vi.stubGlobal('innerHeight', height);
  const node = document.createElement('div');
  document.body.append(node);
  const box = vi.spyOn(node, 'getBoundingClientRect').mockReturnValue(rect);
  return { node, box };
}
const pointer = (x: number, y: number) =>
  window.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: x, clientY: y }));
const read = (node: HTMLElement, name: string) => node.style.getPropertyValue(name);

describe('parallax details', () => {
  it('maps the pointer linearly across the viewport, even before it has a size', () => {
    motion();
    const { node } = stage(new DOMRect(0, 0, 1000, 800));
    const action = parallax(node);
    pointer(250, 600);
    vi.advanceTimersByTime(20);
    expect(read(node, '--pointer-x')).toBe('-0.500');
    expect(read(node, '--pointer-y')).toBe('0.500');
    vi.stubGlobal('innerWidth', 0);
    vi.stubGlobal('innerHeight', 0);
    pointer(0.75, 0.25);
    vi.advanceTimersByTime(20);
    expect(read(node, '--pointer-x')).toBe('0.500');
    expect(read(node, '--pointer-y')).toBe('-0.500');
    action.destroy();
  });

  it('reports no progress for a stage that is not taller than the viewport', () => {
    motion();
    const { node } = stage(new DOMRect(0, 0, 1000, 800));
    const action = parallax(node, { sticky: true });
    expect(read(node, '--scroll-progress')).toBe('0.0000');
    action.destroy();
  });

  it.each([
    ['above', new DOMRect(0, -500, 1000, 400)],
    ['just above', new DOMRect(0, -400, 1000, 400)],
    ['below', new DOMRect(0, 900, 1000, 400)],
    ['just below', new DOMRect(0, 800, 1000, 400)],
  ])('leaves a panel %s the viewport alone', (_, rect) => {
    motion();
    const { node } = stage(rect);
    const action = parallax(node);
    expect(read(node, '--viewport-offset')).toBe('');
    action.destroy();
  });

  it('repaints once per frame on scroll and resize, with passive listeners', () => {
    motion();
    const listen = vi.spyOn(window, 'addEventListener');
    const { node, box } = stage(new DOMRect(0, 200, 1000, 400));
    const action = parallax(node);
    expect(listen).toHaveBeenCalledWith('pointermove', expect.any(Function), { passive: true });
    expect(listen).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true });
    const frames = vi.spyOn(window, 'requestAnimationFrame');
    expect(read(node, '--viewport-offset')).toBe('0.0000');
    box.mockReturnValue(new DOMRect(0, 500, 1000, 400));
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('scroll'));
    expect(frames).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(20);
    expect(read(node, '--viewport-offset')).toBe('0.5000');
    box.mockReturnValue(new DOMRect(0, 200, 1000, 400));
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(20);
    expect(read(node, '--viewport-offset')).toBe('0.0000');
    action.destroy();
  });

  it('clears every property when reduced motion is turned on', () => {
    const { query, media } = motion();
    const { node } = stage(new DOMRect(0, -800, 1000, 2400));
    const action = parallax(node, { sticky: true });
    expect(media).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
    const [event, repaint] = query.addEventListener.mock.calls[0];
    expect(event).toBe('change');
    query.matches = true;
    repaint();
    vi.advanceTimersByTime(20);
    for (const name of ['--scroll-progress', '--viewport-offset', '--pointer-x', '--pointer-y'])
      expect(read(node, name)).toBe('');
    action.destroy();
    expect(query.removeEventListener).toHaveBeenCalledWith('change', repaint);
  });

  it('stops listening and cancels the pending frame when destroyed', () => {
    motion();
    const { node } = stage(new DOMRect(0, 0, 1000, 800));
    const action = parallax(node);
    const cancel = vi.spyOn(window, 'cancelAnimationFrame');
    const frames = vi.spyOn(window, 'requestAnimationFrame');
    pointer(10, 10);
    expect(frames).toHaveBeenCalledTimes(1);
    const pending = frames.mock.results[0].value;
    action.destroy();
    expect(cancel).toHaveBeenCalledWith(pending);
    pointer(900, 700);
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    document.documentElement.dispatchEvent(new Event('pointerleave'));
    expect(frames).toHaveBeenCalledTimes(1);
  });
});

it('observes the node it pauses', () => {
  const observe = vi.fn();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = observe;
      disconnect = vi.fn();
    },
  );
  const node = document.createElement('div');
  pauseOffscreen(node);
  expect(observe).toHaveBeenCalledWith(node);
});

describe('page front matter', () => {
  const page = (...lines: string[]) => lines.join('\n');

  it('closes the front matter only on a line of its own and keeps it out of the body', () => {
    const result = readPage<{ note: string; more: number }>(
      page('---', 'title: T', 'permalink: /t.html', 'note: x---', 'more: 1', '---', 'Body'),
    );
    expect(result.note).toBe('x---');
    expect(result.more).toBe(1);
    expect(result.html).toBe('<p>Body</p>\n');
  });

  it.each([
    ['none', 'Just text'],
    ['not at the start', page('Intro', '---', 'title: T', 'permalink: /t.html', '---', 'Body')],
  ])('requires front matter at the top: %s', (_, source) => {
    expect(() => readPage(source)).toThrow(new Error('Expected YAML front matter'));
  });

  it.each([
    ['a title', page('---', 'permalink: /t.html', '---', '')],
    ['a permalink', page('---', 'title: T', '---', '')],
    ['an absolute permalink', page('---', 'title: T', 'permalink: t.html', '---', '')],
  ])('requires %s', (_, source) => {
    expect(() => readPage(source)).toThrow(
      new Error('Each page requires a title and a permalink starting with /'),
    );
  });
});

describe('game URL parameter', () => {
  const uuid = '58d18099-6a47-418f-8ba2-cb2da6994365';

  it('accepts a bare UUID v4 only', () => {
    expect(match(uuid)).toBe(true);
    expect(match('x' + uuid)).toBe(false);
    expect(match(uuid + 'x')).toBe(false);
  });

  it('passes valid values through and rejects the rest', () => {
    const validate = (value: string) => params.uuid['~standard'].validate(value);
    expect(validate(uuid)).toEqual({ value: uuid });
    expect(validate('schedule.html')).toHaveProperty('issues');
  });
});

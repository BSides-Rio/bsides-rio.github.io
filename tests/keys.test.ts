import { expect, it } from 'vitest';
import { release, steer } from '../src/lib/game/keys.ts';

it.each([
  ['ArrowLeft', -1],
  ['a', -1],
  ['A', -1],
  ['ArrowRight', 1],
  ['d', 1],
  ['D', 1],
  ['ArrowUp', 0],
  ['p', 0],
])('steers with %s', (key, direction) => expect(steer(key)).toBe(direction));

it('keeps flying when the visitor rolls from one arrow to the other', () => {
  expect(release(-1, 'ArrowRight')).toBe(-1);
  expect(release(1, 'a')).toBe(1);
  expect(release(1, 'ArrowRight')).toBe(0);
  expect(release(-1, 'A')).toBe(0);
  expect(release(1, 'p')).toBe(1);
  expect(release(0, 'p')).toBe(0);
});

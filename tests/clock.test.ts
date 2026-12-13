import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import StationClock from '../src/lib/StationClock.svelte';

let clock: ReturnType<typeof StationClock>;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 2, 20, 23, 59, 59, 900));
  clock = mount(StationClock, { target: document.body });
  flushSync();
});

afterEach(async () => {
  await unmount(clock);
  vi.useRealTimers();
});

function angle(hand: string) {
  return document.querySelector('.station-clock .' + hand)?.getAttribute('transform');
}

it('ticks at the next local second across midnight', () => {
  expect(angle('seconds')).toBe('rotate(354)');
  vi.advanceTimersByTime(100);
  flushSync();
  for (const hand of ['hours', 'minutes', 'seconds']) expect(angle(hand)).toBe('rotate(0)');
});

it('reads the device time again after the tab wakes up', () => {
  vi.setSystemTime(new Date(2027, 2, 21, 15, 30, 0));
  document.dispatchEvent(new Event('visibilitychange'));
  flushSync();
  expect(angle('hours')).toBe('rotate(105)');
  expect(angle('minutes')).toBe('rotate(180)');
  expect(angle('seconds')).toBe('rotate(0)');
});

import { afterEach, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Rio from '../src/lib/Rio.svelte';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

function render(reduced = false) {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({
    matches: reduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  document.body.innerHTML =
    '<button id="theme"></button><div class="poster"></div><div class="countdown"></div>';
  const target = document.querySelector<HTMLElement>('.poster')!;
  const dial = document.querySelector<HTMLElement>('.countdown')!;
  const button = document.querySelector<HTMLElement>('#theme')!;
  Object.defineProperty(target, 'offsetHeight', { value: 520 });
  vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 800, 520));
  vi.spyOn(dial, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 720, 390, 80));
  const component = mount(Rio, { target });
  flushSync();
  const scene = target.querySelector<HTMLElement>('.rio-scene')!;
  return { target, component, button, scene };
}

it('moves the landscape opposite the mouse and resets when it leaves', async () => {
  const { target, component, scene } = render();
  target.dispatchEvent(
    new PointerEvent('pointermove', { pointerType: 'mouse', clientX: 800, clientY: 260 }),
  );
  vi.advanceTimersByTime(20);
  expect(parseFloat(scene.style.getPropertyValue('--bx'))).toBeLessThan(0);
  expect(parseFloat(scene.style.getPropertyValue('--fx'))).toBeGreaterThan(0);
  target.dispatchEvent(new Event('pointerleave'));
  vi.advanceTimersByTime(20);
  expect(parseFloat(scene.style.getPropertyValue('--bx'))).toBe(0);
  await unmount(component);
});

it('keeps the sky still on touch and when reduced motion is requested', async () => {
  const { target, component, scene } = render(true);
  target.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'touch' }));
  window.dispatchEvent(new Event('scroll'));
  vi.advanceTimersByTime(20);
  expect(scene.style.getPropertyValue('--by')).toBe('');
  await unmount(component);
});

it('moves the theme button above the countdown on small screens and releases it on navigation', async () => {
  vi.stubGlobal('innerWidth', 390);
  vi.stubGlobal('innerHeight', 800);
  const { button, component } = render();
  expect(parseFloat(button.style.getPropertyValue('--lift'))).toBeGreaterThan(64);
  vi.stubGlobal('innerWidth', 1200);
  window.dispatchEvent(new Event('resize'));
  vi.advanceTimersByTime(20);
  expect(button.style.getPropertyValue('--lift')).toBe('0px');
  await unmount(component);
  expect(button.style.getPropertyValue('--lift')).toBe('');
});

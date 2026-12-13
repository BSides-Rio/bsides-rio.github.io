import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Countdown from '../src/lib/Countdown.svelte';
import Header from '../src/lib/Header.svelte';
import Theme from '../src/lib/Theme.svelte';
import Home from '../src/routes/+page.svelte';
import { load } from '../src/routes/+page.server.ts';
import ui from '../content/ui.json';

let component: Record<string, unknown>;
const target = document.body;
const themeKey = 'bsides-rio-theme';
const eventTime = Date.parse(ui.date + 'T00:00:00-03:00');

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(async () => {
  await unmount(component);
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  target.replaceChildren();
  localStorage.clear();
  delete document.documentElement.dataset.sky;
});

describe('Countdown', () => {
  function render(offset: number) {
    vi.setSystemTime(eventTime + offset);
    component = mount(Countdown, { target });
    flushSync();
    return target.querySelector<HTMLElement>('[role="timer"]')!;
  }

  it('shows three-digit days and pads smaller units', () => {
    const timer = render(-(100 * 86400 + 3723) * 1000);
    expect([...timer.querySelectorAll('b')].map((node) => node.textContent)).toEqual([
      '100',
      '01',
      '02',
      '03',
    ]);
    expect(timer.querySelector('.wide b')?.textContent).toBe('100');
  });

  it('changes at Rio midnight without displaying zero early', () => {
    const timer = render(-250);
    expect(timer.querySelector('span:last-child b')?.textContent).toBe('01');
    vi.advanceTimersByTime(250);
    flushSync();
    expect(timer.textContent?.trim()).toBe(ui.today);
  });

  it('hides after the event day', () => {
    const timer = render(86400000 - 1000);
    expect(timer.hidden).toBe(false);
    vi.advanceTimersByTime(1000);
    flushSync();
    expect(timer.hidden).toBe(true);
  });
});

describe('Mobile navigation', () => {
  beforeEach(() => {
    component = mount(Header, { target });
    flushSync();
  });
  it.each(['escape', 'outside', 'resize'])('closes on %s', (reason) => {
    const button = document.querySelector<HTMLButtonElement>('#mobile-menu-btn')!;
    button.click();
    flushSync();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    if (reason === 'escape') window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    if (reason === 'outside') target.click();
    if (reason === 'resize') window.dispatchEvent(new Event('resize'));
    flushSync();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.querySelector<HTMLElement>('#mobile-menu')?.inert).toBe(true);
    if (reason === 'escape') expect(document.activeElement).toBe(button);
  });
});

describe('Theme', () => {
  function render(time: string) {
    vi.setSystemTime(new Date('2027-03-20T' + time + ':00-03:00'));
    component = mount(Theme, { target });
    flushSync();
    return target.querySelector<HTMLButtonElement>('#theme')!;
  }
  it.each([
    ['05:59', 'night'],
    ['06:00', 'day'],
    ['17:59', 'day'],
    ['18:00', 'night'],
  ])('uses Rio time at %s', (time, sky) => {
    render(time);
    expect(document.documentElement.dataset.sky).toBe(sky);
  });
  it('updates the theme as the sun sets', () => {
    render('17:59');
    vi.advanceTimersByTime(60000);
    expect(document.documentElement.dataset.sky).toBe('night');
  });

  it('changes the theme even if storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    const button = render('08:00');
    button.click();
    expect(document.documentElement.dataset.sky).toBe('night');
  });

  it('supports the keyboard shortcut to restore the automatic theme', () => {
    localStorage.setItem(themeKey, 'night');
    const button = render('10:00');
    button.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    vi.advanceTimersByTime(700);
    expect(document.documentElement.dataset.sky).toBe('day');
    expect(localStorage.getItem(themeKey)).toBe('auto');
  });

  it('restores manual preference and saves a click', () => {
    localStorage.setItem(themeKey, 'night');
    const button = render('10:00');
    expect(document.documentElement.dataset.sky).toBe('night');
    button.click();
    expect(localStorage.getItem(themeKey)).toBe('day');
    expect(document.documentElement.dataset.sky).toBe('day');
  });
  it('restores automatic mode on hold without toggling again on release', () => {
    localStorage.setItem(themeKey, 'day');
    const button = render('23:00');
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0 }));
    vi.advanceTimersByTime(700);
    button.dispatchEvent(new Event('pointerup'));
    button.click();
    expect(localStorage.getItem(themeKey)).toBe('auto');
    expect(document.documentElement.dataset.sky).toBe('night');
    vi.advanceTimersByTime(2200);
    expect(document.querySelector('#theme-help')?.textContent).toBe(ui.themeHint);
  });
});

it('resets stale taps and opens the pigeon secret only after three quick taps', () => {
  component = mount(Home, { target, props: { data: load(), params: {}, form: null } });
  flushSync();
  const button = target.querySelector<HTMLButtonElement>('#mascot')!;
  expect(button.querySelector('img')?.getAttribute('src')).toBe('/images/pigeon.webp');
  const dialog = target.querySelector<HTMLDialogElement>('#secret')!;
  dialog.showModal = vi.fn();
  button.click();
  vi.advanceTimersByTime(3000);
  button.click();
  button.click();
  expect(dialog.showModal).not.toHaveBeenCalled();
  button.click();
  flushSync();
  expect(dialog.showModal).toHaveBeenCalledTimes(1);
  expect(button.dataset.taps).toBe('0');
});

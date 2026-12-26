import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Countdown from '../src/lib/Countdown.svelte';
import Header from '../src/lib/Header.svelte';
import Home from '../src/routes/+page.svelte';
import { load } from '../src/routes/+page.server.ts';
import Backers from '../src/lib/Backers.svelte';
import backers from '../content/backers.json';
import { existsSync } from 'node:fs';
import ui from '../content/ui.json';

let component: Record<string, unknown>;
const target = document.body;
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
  it('marks the current page', async () => {
    await unmount(component);
    component = mount(Header, { target, props: { current: '/contato.html' } });
    flushSync();
    expect(target.querySelector('.site-header [aria-current="page"]')?.getAttribute('href')).toBe(
      '/contato.html',
    );
  });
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

it('resets stale taps and opens the cat secret only after three quick taps', () => {
  component = mount(Home, { target, props: { data: load(), params: {}, form: null } });
  flushSync();
  const button = target.querySelector<HTMLButtonElement>('#mascot')!;
  expect(button.closest('.layer')?.classList.contains('hero')).toBe(true);
  expect(target.querySelectorAll('.hero .layer img')).toHaveLength(4);
  expect(target.querySelector('.hero .scene')?.getAttribute('aria-label')).toBe(load().art);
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

describe('Backers', () => {
  it('shows every backer with its logo, or its name while the art is missing', () => {
    component = mount(Backers, { target, props: backers });
    flushSync();
    const items = backers.groups.flatMap(
      (group) => group.items as { name: string; logo?: string; tier?: string }[],
    );
    expect(target.querySelectorAll('.sticker')).toHaveLength(items.length);
    for (const item of items) {
      if (item.logo) {
        expect(existsSync('static' + item.logo)).toBe(true);
        expect(target.querySelector('img[alt="' + item.name + '"]')).not.toBeNull();
      } else expect(target.textContent).toContain(item.name);
    }
    expect([...target.querySelectorAll('.sticker small')].map((tag) => tag.textContent)).toEqual(
      items.flatMap((item) => item.tier || []),
    );
  });

  it('labels the tier and links out when given', () => {
    component = mount(Backers, {
      target,
      props: {
        kicker: 'k',
        title: 't',
        groups: [{ label: 'g', items: [{ name: 'ACME', tier: 'Ouro', url: 'https://example.com' }] }],
      },
    });
    const link = target.querySelector<HTMLAnchorElement>('a.sticker')!;
    expect(link.href).toBe('https://example.com/');
    expect(link.querySelector('small')!.textContent).toBe('Ouro');
  });
});

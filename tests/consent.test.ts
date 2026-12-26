import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Consent from '../src/lib/Consent.svelte';
import Footer from '../src/lib/Footer.svelte';
import { forgetVisitor, readChoice, saveChoice } from '../src/lib/consent.ts';
import ui from '../content/ui.json';

const observer = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
vi.stubGlobal('ResizeObserver', observer);

const target = document.body;
let mounted: Record<string, unknown> | undefined;
beforeEach(() => localStorage.clear());
afterEach(async () => {
  if (mounted) await unmount(mounted);
  mounted = undefined;
  target.replaceChildren();
});

describe('the saved choice', () => {
  it('is nothing until the visitor answers', () => {
    expect(readChoice()).toBeUndefined();
    saveChoice('granted');
    expect(readChoice()).toBe('granted');
    saveChoice('denied');
    expect(readChoice()).toBe('denied');
    expect(Object.keys(localStorage)).toEqual(['consent']);
  });

  it('ignores a value it did not write', () => {
    localStorage.setItem('consent', 'yes');
    expect(readChoice()).toBeUndefined();
  });

  it('asks again where the browser blocks storage', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(() => saveChoice('granted', blocked)).not.toThrow();
    expect(readChoice(blocked)).toBeUndefined();
  });
});

it('forgets the visitor in every storage and keeps what is not ours to erase', () => {
  sessionStorage.clear();
  sessionStorage.setItem('ph_phc_x_window_id', 'w');
  sessionStorage.setItem('sveltekit:snapshot', '{}');
  sessionStorage.setItem('graph_ph_', '1');
  localStorage.setItem('ph_phc_x_posthog', '{}');
  localStorage.setItem('__ph_opt_in_out_phc_x', '0');
  localStorage.setItem('consent', 'denied');
  forgetVisitor();
  expect(Object.keys(sessionStorage).sort()).toEqual(['graph_ph_', 'sveltekit:snapshot']);
  expect(Object.keys(localStorage).sort()).toEqual(['__ph_opt_in_out_phc_x', 'consent']);
  forgetVisitor('__ph_');
  expect(Object.keys(localStorage)).toEqual(['consent']);
  const blocked = new Proxy({} as Storage, {
    ownKeys: () => {
      throw new Error('blocked');
    },
  });
  sessionStorage.setItem('ph_after', '1');
  expect(() => forgetVisitor('ph_', [blocked, sessionStorage])).not.toThrow();
  expect(sessionStorage.getItem('ph_after')).toBeNull();
});

describe('Consent', () => {
  const show = (focused?: boolean) => {
    const onchoose = vi.fn();
    mounted = mount(Consent, { target, props: { onchoose, focused } });
    flushSync();
    return onchoose;
  };
  const buttons = () => [...target.querySelectorAll<HTMLButtonElement>('.consent button')];

  it('explains the choice and what stays either way, with a link to the details', () => {
    show();
    const panel = target.querySelector<HTMLElement>('.consent')!;
    expect(panel.tagName).toBe('ASIDE');
    expect(panel.getAttribute('aria-labelledby')).toBe(panel.querySelector('h2')!.id);
    expect(panel.querySelector('h2')!.textContent).toBe(ui.consent.title);
    expect(panel.textContent).toContain(ui.consent.text);
    expect(panel.textContent).toContain(ui.consent.kept);
    expect(panel.querySelector('a')!.getAttribute('href')).toBe('/privacidade.html');
    expect(document.activeElement).not.toBe(panel);
  });

  it('gives both answers the same weight and reports the one chosen', () => {
    const onchoose = show();
    expect(buttons().map((button) => [button.textContent, button.type, button.className])).toEqual([
      [ui.consent.accept, 'button', buttons()[1].className],
      [ui.consent.deny, 'button', buttons()[0].className],
    ]);
    buttons()[0].click();
    expect(onchoose).toHaveBeenLastCalledWith('granted');
    buttons()[1].click();
    expect(onchoose).toHaveBeenLastCalledWith('denied');
    expect(onchoose).toHaveBeenCalledTimes(2);
  });

  it('takes the focus only when the visitor reopened it', () => {
    show(true);
    expect(document.activeElement).toBe(target.querySelector('.consent'));
  });
});

describe('Footer', () => {
  it('offers to change the answer only where there is a question', () => {
    mounted = mount(Footer, { target });
    flushSync();
    expect(target.querySelector('footer button')).toBeNull();
    expect([...target.querySelectorAll('.legal a')].map((link) => link.getAttribute('href'))).toEqual([
      '/codigo-de-conduta.html',
      '/privacidade.html',
    ]);
    expect((mounted as { focusCookies(): void }).focusCookies()).toBeUndefined();
  });

  it('reopens the banner and takes the focus back', () => {
    const onCookies = vi.fn();
    mounted = mount(Footer, { target, props: { onCookies } });
    flushSync();
    const button = target.querySelector<HTMLButtonElement>('footer button')!;
    expect(button.textContent).toBe(ui.consent.change);
    button.click();
    expect(onCookies).toHaveBeenCalledOnce();
    (mounted as { focusCookies(): void }).focusCookies();
    expect(document.activeElement).toBe(button);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Scene from '../src/lib/Scene.svelte';
import ArtPanel from '../src/lib/ArtPanel.svelte';
import { effects, layers, place, spots } from '../src/lib/art.ts';
import { parallax } from '../src/lib/parallax.ts';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

function motion(reduced: boolean) {
  const listeners = new Set<() => void>();
  const query = {
    matches: reduced,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  vi.stubGlobal('matchMedia', () => query);
  return { query, listeners };
}

function stage(rect: DOMRect) {
  vi.useFakeTimers();
  vi.stubGlobal('innerWidth', 1000);
  vi.stubGlobal('innerHeight', 800);
  const node = document.createElement('div');
  document.body.append(node);
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue(rect);
  return node;
}

const mouse = (x: number, y: number, pointerType = 'mouse') =>
  window.dispatchEvent(new PointerEvent('pointermove', { pointerType, clientX: x, clientY: y }));
const value = (node: HTMLElement, name: string) => parseFloat(node.style.getPropertyValue(name));

describe('parallax', () => {
  it('follows the mouse, ignores touch and recenters when the pointer leaves', () => {
    motion(false);
    const node = stage(new DOMRect(0, 0, 1000, 800));
    const action = parallax(node);
    mouse(1000, 0);
    vi.advanceTimersByTime(20);
    expect(value(node, '--pointer-x')).toBe(1);
    expect(value(node, '--pointer-y')).toBe(-1);
    mouse(0, 800, 'touch');
    vi.advanceTimersByTime(20);
    expect(value(node, '--pointer-x')).toBe(1);
    document.documentElement.dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(20);
    expect(value(node, '--pointer-x')).toBe(0);
    action.destroy();
  });

  it('reports the position of a panel in the viewport', () => {
    motion(false);
    const node = stage(new DOMRect(0, 600, 1000, 400));
    const action = parallax(node);
    expect(value(node, '--viewport-offset')).toBeCloseTo(0.667, 2);
    action.destroy();
  });

  it('reports progress through a sticky stage', () => {
    motion(false);
    const node = stage(new DOMRect(0, -800, 1000, 2400));
    const action = parallax(node, { sticky: true });
    expect(value(node, '--scroll-progress')).toBe(0.5);
    expect(value(node, '--viewport-offset')).toBe(0);
    action.destroy();
  });

  it('stays still when reduced motion is requested', () => {
    const { query, listeners } = motion(false);
    const node = stage(new DOMRect(0, -800, 1000, 2400));
    const action = parallax(node, { sticky: true });
    expect(node.style.getPropertyValue('--scroll-progress')).not.toBe('');
    query.matches = true;
    listeners.forEach((fn) => fn());
    vi.advanceTimersByTime(20);
    mouse(500, 400);
    vi.advanceTimersByTime(20);
    expect(node.style.getPropertyValue('--scroll-progress')).toBe('');
    expect(node.style.getPropertyValue('--pointer-x')).toBe('');
    action.destroy();
    expect(listeners.size).toBe(0);
  });
});

describe('Scene', () => {
  it('stacks every layer with its effects and frames the requested spot', async () => {
    const foreground = createRawSnippet(() => ({ render: () => '<button id="spot"></button>' }));
    const scene = mount(Scene, {
      target: document.body,
      props: { from: spots.cat, to: spots.contact, label: 'Arte', foreground },
    });
    flushSync();
    const root = document.querySelector<HTMLElement>('.scene')!;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.style.getPropertyValue('--from-x')).toBe(String(spots.cat[0]));
    expect(root.style.getPropertyValue('--to-width')).toBe(String(spots.contact[2]));
    expect(root.style.getPropertyValue('--narrow-from-width')).toBe(String(spots.cat[2]));
    expect([...document.querySelectorAll('.layer img')].map((img) => img.getAttribute('src'))).toEqual(
      layers.map((layer) => '/images/hekate/' + layer.name + '.webp'),
    );
    expect(document.querySelectorAll('.fx')).toHaveLength(effects.length);
    expect(document.querySelector('.layer.hero #spot')).not.toBeNull();
    await unmount(scene);
  });

  it('is decorative without a label and places panels in artwork percentages', async () => {
    motion(true);
    const panel = mount(ArtPanel, { target: document.body, props: { focus: spots.radio, tilt: 2 } });
    flushSync();
    expect(document.querySelector('.scene')?.getAttribute('aria-hidden')).toBe('true');
    expect(document.querySelector<HTMLElement>('.art-panel')?.style.getPropertyValue('--tilt')).toBe(
      '2deg',
    );
    expect(place([0, 800, 1129, 400])).toBe('left:0%;top:50%;width:100%;height:25%');
    await unmount(panel);
  });
});

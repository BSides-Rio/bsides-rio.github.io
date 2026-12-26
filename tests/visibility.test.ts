import { expect, it, vi } from 'vitest';
import { onceVisible, pauseOffscreen } from '../src/lib/visibility.ts';

it('pauses animations outside the viewport and cleans up on navigation', () => {
  const node = document.createElement('div');
  const disconnect = vi.fn();
  let update: (entries: { isIntersecting: boolean }[]) => void;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof update) {
        update = callback;
      }
      observe(target: HTMLElement) {
        expect(target).toBe(node);
      }
      disconnect = disconnect;
    },
  );
  try {
    const action = pauseOffscreen(node);
    update!([{ isIntersecting: false }]);
    expect(node.classList.contains('offscreen')).toBe(true);
    update!([{ isIntersecting: true }]);
    expect(node.classList.contains('offscreen')).toBe(false);
    action?.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});

it('reveals an element once, only when it enters the screen', () => {
  const node = document.createElement('div');
  const observe = vi.fn();
  const disconnect = vi.fn();
  let update: (entries: { isIntersecting: boolean }[]) => void;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof update) {
        update = callback;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
  try {
    const reveal = vi.fn();
    const stop = onceVisible(reveal)(node);
    expect(observe).toHaveBeenCalledExactlyOnceWith(node);
    update!([{ isIntersecting: false }]);
    expect(reveal).not.toHaveBeenCalled();
    expect(disconnect).not.toHaveBeenCalled();
    update!([{ isIntersecting: false }, { isIntersecting: true }]);
    expect(reveal).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledOnce();
    stop?.();
    expect(disconnect).toHaveBeenCalledTimes(2);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('reveals at once in browsers that cannot observe the screen', () => {
  vi.stubGlobal('IntersectionObserver', undefined);
  try {
    const reveal = vi.fn();
    onceVisible(reveal)(document.createElement('div'));
    expect(reveal).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});

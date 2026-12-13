import { expect, it, vi } from 'vitest';
import { pauseOffscreen } from '../src/lib/visibility.ts';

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

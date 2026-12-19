export type ParallaxOptions = { sticky?: boolean };

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

/**
 * Publishes pointer and scroll position as CSS custom properties on `node`:
 * --mx and --my follow the mouse (-1 to 1), --v is the vertical position of the node in
 * the viewport (-1 to 1) and, for a sticky stage, --p is the scroll progress through it (0 to 1).
 */
export function parallax(node: HTMLElement, options: ParallaxOptions = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0,
    mx = 0,
    my = 0;

  function paint() {
    frame = 0;
    if (reduced.matches) {
      for (const name of ['--p', '--v', '--mx', '--my']) node.style.removeProperty(name);
      return;
    }
    const rect = node.getBoundingClientRect();
    const height = innerHeight || 1;
    if (options.sticky) {
      const span = rect.height - height;
      const progress = span > 0 ? Math.max(0, Math.min(1, -rect.top / span)) : 0;
      node.style.setProperty('--p', progress.toFixed(4));
      node.style.setProperty('--v', (progress * 2 - 1).toFixed(4));
    } else if (rect.bottom > 0 && rect.top < height) {
      const offset = rect.top + rect.height / 2 - height / 2;
      node.style.setProperty('--v', clamp(offset / (height / 2 + rect.height / 2)).toFixed(4));
    }
    node.style.setProperty('--mx', mx.toFixed(3));
    node.style.setProperty('--my', my.toFixed(3));
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    mx = clamp((event.clientX / (innerWidth || 1)) * 2 - 1);
    my = clamp((event.clientY / (innerHeight || 1)) * 2 - 1);
    schedule();
  }
  function leave() {
    mx = my = 0;
    schedule();
  }

  window.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reduced.addEventListener?.('change', schedule);
  paint();

  return {
    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener?.('change', schedule);
    },
  };
}

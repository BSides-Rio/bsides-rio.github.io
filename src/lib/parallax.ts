export type ParallaxOptions = { sticky?: boolean };

const PROPERTIES = ['--scroll-progress', '--viewport-offset', '--pointer-x', '--pointer-y'];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const fromCenter = (position: number, size: number) => clamp((position / (size || 1)) * 2 - 1, -1, 1);

export function parallax(node: HTMLElement, options: ParallaxOptions = {}) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let scheduledFrame = 0,
    pointerX = 0,
    pointerY = 0;

  function publish() {
    scheduledFrame = 0;
    if (reducedMotion.matches) {
      for (const property of PROPERTIES) node.style.removeProperty(property);
      return;
    }
    const rect = node.getBoundingClientRect();
    const viewportHeight = innerHeight || 1;
    if (options.sticky) {
      const scrollableDistance = rect.height - viewportHeight;
      const progress = scrollableDistance > 0 ? clamp(-rect.top / scrollableDistance, 0, 1) : 0;
      node.style.setProperty('--scroll-progress', progress.toFixed(4));
      node.style.setProperty('--viewport-offset', (progress * 2 - 1).toFixed(4));
    } else if (rect.bottom > 0 && rect.top < viewportHeight) {
      const distanceBetweenCenters = rect.top + rect.height / 2 - viewportHeight / 2;
      const distanceUntilOffscreen = viewportHeight / 2 + rect.height / 2;
      const offset = clamp(distanceBetweenCenters / distanceUntilOffscreen, -1, 1);
      node.style.setProperty('--viewport-offset', offset.toFixed(4));
    }
    node.style.setProperty('--pointer-x', pointerX.toFixed(3));
    node.style.setProperty('--pointer-y', pointerY.toFixed(3));
  }
  function schedule() {
    if (!scheduledFrame) scheduledFrame = requestAnimationFrame(publish);
  }
  function followMouse(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    pointerX = fromCenter(event.clientX, innerWidth);
    pointerY = fromCenter(event.clientY, innerHeight);
    schedule();
  }
  function recenter() {
    pointerX = pointerY = 0;
    schedule();
  }

  window.addEventListener('pointermove', followMouse, { passive: true });
  document.documentElement.addEventListener('pointerleave', recenter);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reducedMotion.addEventListener?.('change', schedule);
  publish();

  return {
    destroy() {
      cancelAnimationFrame(scheduledFrame);
      window.removeEventListener('pointermove', followMouse);
      document.documentElement.removeEventListener('pointerleave', recenter);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reducedMotion.removeEventListener?.('change', schedule);
    },
  };
}

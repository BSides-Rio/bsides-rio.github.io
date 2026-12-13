export function pauseOffscreen(node: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined') return;
  const observer = new IntersectionObserver(([entry]) => {
    node.classList.toggle('offscreen', !entry.isIntersecting);
  });
  observer.observe(node);
  return { destroy: () => observer.disconnect() };
}

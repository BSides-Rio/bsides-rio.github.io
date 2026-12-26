export function pauseOffscreen(node: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined') return;
  const observer = new IntersectionObserver(([entry]) => {
    node.classList.toggle('offscreen', !entry.isIntersecting);
  });
  observer.observe(node);
  return { destroy: () => observer.disconnect() };
}

/** Attachment that runs `reveal` once, when the element first enters the screen. */
export const onceVisible = (reveal: () => void) => (node: Element) => {
  if (typeof IntersectionObserver === 'undefined') return reveal();
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    reveal();
  });
  observer.observe(node);
  return () => observer.disconnect();
};

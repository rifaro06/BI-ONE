export function scrollToElement(element, block = 'start') {
  if (!element || typeof element.scrollIntoView !== 'function') return;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  requestAnimationFrame(() => {
    element.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block,
    });
  });
}

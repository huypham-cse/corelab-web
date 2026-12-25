// One-time entrances. An element is hidden only by this module, and only while it is still below the
// window, so a page without JavaScript, with reduced motion or already in view is always complete.
// The movement itself is in the CSS next to each component, under [data-enter].
const TARGETS = '.lab-index li, .fund-path li, .lid-row li, [data-wipe]';

export function initEffects() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const waiting = [...document.querySelectorAll(TARGETS)].filter(
    (node) => node.getBoundingClientRect().top > innerHeight,
  );
  const observer = new IntersectionObserver(
    (entries) =>
      entries
        .filter((entry) => entry.isIntersecting || entry.boundingClientRect.top < 0)
        .forEach(({ target }, order) => {
          target.style.setProperty('--order', order);
          target.dataset.enter = 'in';
          observer.unobserve(target);
        }),
    { rootMargin: '0px 0px -12%' },
  );
  for (const node of waiting) {
    node.dataset.enter = 'wait';
    observer.observe(node);
  }
}

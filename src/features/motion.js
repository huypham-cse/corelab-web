// Progressive enhancement: content stays visible when JS or observers are unavailable.
export function initMotion() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll(
    '.about-content, .community-panel, .home-cta, .theme-section, .contact-section',
  );
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.08 },
  );
  targets.forEach((target) => {
    target.classList.add('reveal');
    observer.observe(target);
  });
  reduced.addEventListener('change', (event) => {
    if (!event.matches) return;
    observer.disconnect();
    targets.forEach((target) => target.classList.remove('reveal'));
  });
}

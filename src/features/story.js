export function initStory() {
  if (!('IntersectionObserver' in window)) return;
  const links = Array.from(document.querySelectorAll('.story-rail a'));
  if (!links.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('story-beat-in');
        for (const link of links) {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-12% 0px -40% 0px' },
  );
  document.querySelectorAll('.story-beats article').forEach((chapter) => observer.observe(chapter));
}

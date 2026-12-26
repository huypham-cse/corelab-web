import { $, $$ } from '../lib/dom.js';

/** One orange line runs along the menu. Between pages a view transition carries it to its new place. */
function initLine(nav) {
  const line = document.createElement('i');
  line.className = 'nav-line';
  line.ariaHidden = 'true';
  nav.append(line);
  const links = $$('a:not(.nav-give)', nav);
  const here = links.find((link) => link.hasAttribute('aria-current'));
  const to = (link) => {
    line.toggleAttribute('data-on', Boolean(link));
    if (!link) return;
    line.style.setProperty('--x', link.offsetLeft + 'px');
    line.style.setProperty('--w', link.offsetWidth);
  };
  const slide = (link) => {
    line.dataset.live = ''; // The first placement of a page is not a movement.
    to(link);
  };
  for (const link of links) {
    link.addEventListener('pointerenter', () => slide(link));
    link.addEventListener('focus', () => slide(link));
  }
  nav.addEventListener('pointerleave', () => to(here));
  nav.addEventListener('focusout', () => to(here));
  to(here); // Before the first frame, so that the view transition finds the line in place.
  new ResizeObserver(() => to(here)).observe(nav);
}

export function initMenu() {
  const button = $('.menu-button');
  const nav = $('#main-nav');
  if (!button || !nav) return;
  initLine(nav);
  const set = (open) => {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    nav.dataset.open = String(open);
  };
  button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || nav.dataset.open !== 'true') return;
    set(false);
    button.focus();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('.site-header')) set(false);
  });
  $$('a', nav).forEach((link) => link.addEventListener('click', () => set(false)));
  matchMedia('(max-width: 1020px)').addEventListener('change', () => set(false));
}

import { $, $$ } from '../lib/dom.js';

export function initMenu() {
  const button = $('.menu-button');
  const nav = $('#main-nav');
  if (!button || !nav) return;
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

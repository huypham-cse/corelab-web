import { $, $$ } from '../lib/dom.js';

function setMenu(open) {
  const button = $('.mobile-menu');
  if (!button) return;
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  $('#main-nav').dataset.open = String(open);
}

export function initMenu() {
  $('.mobile-menu')?.addEventListener('click', (event) => {
    setMenu(event.currentTarget.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || $('#main-nav')?.dataset.open !== 'true') return;
    setMenu(false);
    $('.mobile-menu').focus();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('.site-header')) setMenu(false);
  });
  $$('#main-nav a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  window.matchMedia('(max-width: 1100px)').addEventListener('change', () => setMenu(false));
}

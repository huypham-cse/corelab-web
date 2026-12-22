import { $ } from '../lib/dom.js';

let toastTimer;
export function toast(message) {
  const element = $('.toast');
  element.textContent = message;
  element.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    element.hidden = true;
  }, 5000);
}

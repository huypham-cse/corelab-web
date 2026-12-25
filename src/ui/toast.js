import { $ } from '../lib/dom.js';

let toastTimer;
/** A short notice; `link` adds one button-like link after the text. */
export function toast(message, link) {
  const element = $('.toast');
  element.textContent = message;
  if (link) {
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.label;
    element.append(' ', a);
  }
  element.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => {
      element.hidden = true;
    },
    link ? 9000 : 5000,
  );
}

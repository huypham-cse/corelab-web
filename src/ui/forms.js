import { authError } from '../lib/auth-core.js';
import { $, $$ } from '../lib/dom.js';

export function status(form, text, error = false) {
  const el = $('.form-status', form);
  if (el) {
    el.textContent = text;
    el.dataset.error = String(error);
  }
}
export function onForm(selector, handler) {
  const form = $(selector);
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity() || form.dataset.busy) return;
    form.dataset.busy = 'true';
    const submit =
      $('button[type=submit],button:not([type])', form) || document.querySelector(`button[form="${form.id}"]`);
    if (submit) submit.disabled = true;
    status(form, 'Đang xử lý…');
    try {
      await handler(new FormData(form), form);
    } catch (error) {
      status(form, authError(error), true);
    } finally {
      delete form.dataset.busy;
      if (submit) submit.disabled = false;
    }
  });
}

export function initPasswordToggles() {
  $$('[data-toggle-password]').forEach((button) =>
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.togglePassword);
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.textContent = visible ? 'Ẩn' : 'Hiện';
      button.setAttribute('aria-label', visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      button.setAttribute('aria-pressed', String(visible));
    }),
  );
}

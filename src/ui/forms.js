import { authError } from '../lib/auth-core.js';
import { $, $$ } from '../lib/dom.js';
import { backend } from '../lib/supabase.js';

export function status(form, text, error = false) {
  const el = $('.form-status', form);
  if (el) {
    el.textContent = text;
    el.dataset.error = String(error);
  }
}
// Browser validation bubbles follow the browser language, so the messages are written here in Vietnamese.
const vnd = (n) => new Intl.NumberFormat('vi-VN').format(n);
export function problem(input) {
  const { validity: v } = input;
  if (v.valid) return '';
  const name = $('span', input.closest('label'))?.textContent.split(',')[0].toLocaleLowerCase('vi') || 'mục này';
  if (v.valueMissing) return `Hãy nhập ${name}.`;
  if (v.badInput) return 'Hãy nhập một số.';
  if (v.rangeUnderflow) return `Số nhỏ nhất là ${vnd(input.min)}.`;
  if (v.rangeOverflow) return `Số lớn nhất là ${vnd(input.max)}.`;
  if (v.stepMismatch) return 'Hãy nhập số nguyên.';
  if (v.typeMismatch) return 'Email cần có dạng ten@vidu.vn.';
  if (v.tooShort) return `Cần ít nhất ${input.minLength} ký tự, hiện có ${input.value.length}.`;
  return input.dataset.invalid || 'Nội dung chưa đúng định dạng.';
}
function show(input) {
  const message = problem(input);
  const holder = input.closest('.field');
  let note = holder.querySelector('.field-error');
  if (!message) {
    note?.remove();
    input.removeAttribute('aria-invalid');
    return true;
  }
  if (!note) {
    note = document.createElement('span');
    note.className = 'field-error';
    note.setAttribute('role', 'alert');
    holder.append(note);
  }
  note.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  return false;
}
/** Checks every enabled field of a form or fieldset and moves focus to the first problem. */
export function validate(container) {
  const inputs = $$('.field :is(input, textarea)', container).filter((input) => input.willValidate);
  const wrong = inputs.filter((input) => !show(input));
  wrong[0]?.focus();
  return !wrong.length;
}
export function initValidation() {
  $$('form').forEach((form) => (form.noValidate = true));
  document.addEventListener('input', ({ target }) => {
    if (target.getAttribute('aria-invalid') === 'true') show(target);
  });
}

export function onForm(selector, handler) {
  const form = $(selector);
  if (!form) return;
  backend().catch(() => {}); // Loads while the visitor types. A failure is reported on submit.
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.dataset.busy || !validate(form)) return;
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

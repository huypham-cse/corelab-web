import { authError, safeNext } from '../lib/auth-core.js';
import { $, $$ } from '../lib/dom.js';
import { backend } from '../lib/supabase.js';
import { onForm, status } from '../ui/forms.js';
import { toast } from '../ui/toast.js';

const params = new URLSearchParams(location.search);
const next = safeNext(params.get('next'));
const deadResetLink =
  'Liên kết khôi phục không hợp lệ, đã hết hạn hoặc được mở ở trình duyệt khác với nơi bạn yêu cầu. Hãy gửi lại liên kết.';

function initAuthForms() {
  onForm('#register-form', async (data, form) => {
    const { auth } = await backend();
    const result = await auth.register({
      fullName: data.get('full-name'),
      username: data.get('username'),
      email: data.get('email'),
      password: data.get('password'),
      confirmation: data.get('confirm-password'),
    });
    if (result.session) {
      location.assign('./account.html');
      return;
    }
    status(form, 'Đăng ký thành công. Hãy kiểm tra hộp thư và mở liên kết xác nhận email.');
    form.reset();
  });
  onForm('#login-form', async (data, form) => {
    const resend = $('#resend-confirmation');
    resend.hidden = true;
    try {
      const { auth } = await backend();
      await auth.login(data.get('email'), data.get('password'));
    } catch (error) {
      resend.hidden = error?.code !== 'email_not_confirmed';
      throw error;
    }
    status(form, 'Đăng nhập thành công.');
    location.assign('./' + next);
  });
  $('#resend-confirmation')?.addEventListener('click', async ({ currentTarget: button }) => {
    const form = button.form;
    button.disabled = true;
    status(form, 'Đang gửi…');
    try {
      const { auth } = await backend();
      await auth.resendConfirmation(form.elements.email.value);
      status(form, 'Đã gửi lại email xác nhận. Kiểm tra cả mục thư rác.');
    } catch (error) {
      status(form, authError(error), true);
    } finally {
      button.disabled = false;
    }
  });
  onForm('#forgot-form', async (data, form) => {
    const { auth } = await backend();
    await auth.reset(data.get('email'));
    status(form, 'Nếu email đã được đăng ký, bạn sẽ nhận được liên kết khôi phục. Kiểm tra cả mục thư rác.');
  });
  onForm('#reset-form', async (data, form) => {
    const { auth } = await backend();
    if (!(await auth.user())) throw new Error(deadResetLink);
    await auth.updatePassword(data.get('password'), data.get('confirm-password'));
    await auth.logout();
    form.reset();
    status(form, 'Đã cập nhật mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới.');
  });
}

// Says that a recovery link is unusable before the student types a new password.
async function checkResetLink() {
  const form = $('#reset-form');
  if (!form) return;
  try {
    const { auth } = await backend();
    if (!(await auth.user())) status(form, deadResetLink, true);
  } catch (error) {
    status(form, authError(error), true);
  }
}

async function callback() {
  const element = $('#callback-status');
  if (!element) return;
  if (params.get('error') || new URLSearchParams(location.hash.slice(1)).get('error')) {
    element.textContent = 'Liên kết xác nhận không hợp lệ hoặc đã hết hạn. Hãy đăng ký hoặc yêu cầu liên kết mới.';
    return;
  }
  try {
    const { auth } = await backend();
    const user = await auth.user();
    // Supabase adds a code only after it has confirmed the email. The session itself
    // opens only in the browser that registered, so elsewhere the student signs in.
    element.textContent = user
      ? 'Email đã được xác nhận. Tài khoản của bạn đã sẵn sàng.'
      : params.has('code')
        ? 'Email đã được xác nhận. Bạn có thể đăng nhập.'
        : 'Chưa tìm thấy phiên xác thực. Hãy mở lại liên kết trong email trên trình duyệt đã dùng để đăng ký.';
    if (user) {
      const a = $('.auth-form .button');
      a.href = './account.html';
      a.textContent = 'Vào tài khoản';
    }
  } catch (e) {
    element.textContent = authError(e);
  }
}

function initSignOut() {
  $$('[data-signout]').forEach((button) =>
    button.addEventListener('click', async () => {
      if (params.get('preview') === '1') {
        location.assign('./login.html');
        return;
      }
      button.disabled = true;
      try {
        const { auth } = await backend();
        await auth.logout();
        location.assign('./login.html');
      } catch (e) {
        toast(authError(e));
        button.disabled = false;
      }
    }),
  );
}

export function initAuth() {
  initAuthForms();
  callback();
  checkResetLink();
  initSignOut();
}

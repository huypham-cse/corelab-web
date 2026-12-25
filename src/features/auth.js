import { authError, safeNext } from '../lib/auth-core.js';
import { $, $$ } from '../lib/dom.js';
import { auth, supabase } from '../lib/supabase.js';
import { onForm, status } from '../ui/forms.js';
import { toast } from '../ui/toast.js';

const params = new URLSearchParams(location.search);
const next = safeNext(params.get('next'));
const deadResetLink =
  'Liên kết khôi phục không hợp lệ, đã hết hạn hoặc được mở ở trình duyệt khác với nơi bạn yêu cầu. Hãy gửi lại liên kết.';

function initAuthForms() {
  onForm('#register-form', async (data, form) => {
    const result = await auth.register({
      fullName: data.get('full-name'),
      username: data.get('username'),
      email: data.get('email'),
      password: data.get('password'),
      confirmation: data.get('confirm-password'),
    });
    if (result.session) {
      location.replace('./' + next);
      return;
    }
    status(form, 'Đã tạo tài khoản. Kiểm tra email để xác nhận rồi đăng nhập.');
    form.elements.password.value = '';
    form.elements['confirm-password'].value = '';
  });
  onForm('#login-form', async (data, form) => {
    const resend = $('#resend-confirmation');
    resend.hidden = true;
    try {
      await auth.login(data.get('email'), data.get('password'));
    } catch (error) {
      resend.hidden = error?.code !== 'email_not_confirmed';
      throw error;
    }
    status(form, 'Đăng nhập thành công.');
    location.replace('./' + next);
  });
  $('#resend-confirmation')?.addEventListener('click', async ({ currentTarget: button }) => {
    const form = button.form;
    button.disabled = true;
    status(form, 'Đang gửi…');
    try {
      await auth.resendConfirmation(form.elements.email.value);
      status(form, 'Đã gửi lại email xác nhận. Kiểm tra cả mục thư rác.');
    } catch (error) {
      status(form, authError(error), true);
    } finally {
      button.disabled = false;
    }
  });
  onForm('#forgot-form', async (data, form) => {
    await auth.reset(data.get('email'));
    status(form, 'Nếu email đã được đăng ký, bạn sẽ nhận được liên kết khôi phục. Kiểm tra cả mục thư rác.');
  });
  onForm('#reset-form', async (data, form) => {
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
  const link = $('[data-account-nav]');
  const entering = $('#login-form') || $('#register-form');
  if (entering && params.has('next')) {
    $$('.auth-switch a').forEach((a) => {
      a.href += '?next=' + encodeURIComponent(next);
    });
  }
  if (supabase) {
    // Use the SDK's initial session and auth events; never store a password or token ourselves.
    supabase.auth.onAuthStateChange((event, session) => {
      if (link) {
        link.textContent = session?.user ? 'Tài khoản' : 'Đăng nhập';
        link.href = session?.user ? './account.html' : './login.html';
      }
      if (entering && session?.user && event === 'INITIAL_SESSION') location.replace('./' + next);
    });
  }
  initAuthForms();
  callback();
  checkResetLink();
  initSignOut();
}

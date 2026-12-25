/* CoreLab source update 46a7b94: generated from merged feature modules. */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];


function validateRegistration({ fullName, username, email, password, confirmation }) {
  if (!fullName || fullName.trim().length < 2 || fullName.trim().length > 120)
    throw new Error('Họ và tên cần từ 2 đến 120 ký tự.');
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username || ''))
    throw new Error('Tên tài khoản cần 3–30 chữ cái không dấu, số hoặc dấu gạch dưới.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) throw new Error('Email chưa hợp lệ.');
  if (!password || password.length < 8 || password.length > 128) throw new Error('Mật khẩu cần từ 8 đến 128 ký tự.');
  if (password !== confirmation) throw new Error('Hai mật khẩu chưa trùng khớp.');
  return { fullName: fullName.trim(), username, email: email.trim(), password };
}

function safeNext(value, fallback = 'account.html') {
  const allowed = new Set([
    'account.html',
    'transactions.html',
    'history.html',
    'contact.html',
    'virtual-lab.html',
    'simulation.html',
  ]);
  return allowed.has(value) ? value : fallback;
}

function authError(error) {
  const messages = {
    invalid_credentials: 'Email hoặc mật khẩu chưa đúng.',
    email_not_confirmed: 'Bạn cần xác nhận email trước khi đăng nhập.',
    user_already_exists: 'Email này đã được đăng ký. Hãy đăng nhập hoặc khôi phục mật khẩu.',
    email_exists: 'Email này đã được đăng ký.',
    // Supabase's built-in mail service only delivers to members of the project's organization.
    email_address_not_authorized: 'CoreLab chưa gửi được email tới địa chỉ này. Hãy thử lại sau.',
    email_address_invalid: 'Địa chỉ email không được dịch vụ chấp nhận. Hãy dùng email thật của bạn.',
    weak_password: 'Mật khẩu chưa đủ mạnh. Hãy dùng mật khẩu dài và khó đoán hơn.',
    same_password: 'Mật khẩu mới cần khác mật khẩu cũ.',
    over_email_send_rate_limit: 'CoreLab đã gửi hết lượt email cho lúc này. Hãy thử lại sau khoảng một giờ.',
    over_request_rate_limit: 'Có quá nhiều yêu cầu. Hãy thử lại sau.',
    signup_disabled: 'CoreLab đang tạm dừng nhận tài khoản mới.',
    otp_expired: 'Liên kết đã hết hạn. Hãy yêu cầu một liên kết mới.',
    validation_failed: 'Thông tin chưa hợp lệ. Hãy kiểm tra lại các trường.',
    23505: 'Tên tài khoản này đã có người dùng. Hãy chọn tên khác.',
    refresh_token_not_found: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    refresh_token_already_used: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  };
  if (messages[error?.code]) return messages[error.code];
  if (error?.message?.includes('Failed to fetch')) return 'Không thể kết nối. Kiểm tra mạng và thử lại.';
  if (error?.message?.startsWith('Error sending')) return 'CoreLab chưa gửi được email. Hãy thử lại sau.';
  // Supabase hides why the profile was refused. The form has already checked every other
  // profile rule, so a username that is taken is the expected cause.
  if (error?.message?.includes('duplicate key') || error?.message === 'Database error saving new user')
    return 'Tên tài khoản này có thể đã có người dùng. Hãy chọn tên khác rồi thử lại.';
  // Messages written in this project are Vietnamese. Anything else comes from a service in English.
  if (error && !error.code && !error.status && /[^\x00-\x7f]/.test(error.message)) return error.message;
  return 'Có lỗi xảy ra. Vui lòng thử lại.';
}

function createAuthService(client, baseUrl) {
  const requireClient = () => {
    if (!client) throw new Error('Chưa kết nối dịch vụ xác thực. Vui lòng quay lại sau.');
    return client;
  };
  const url = (page) => new URL(page, baseUrl).href;
  const check = (result) => {
    if (result.error) throw result.error;
    return result.data;
  };
  return {
    async register(input) {
      const valid = validateRegistration(input);
      const data = check(
        await requireClient().auth.signUp({
          email: valid.email,
          password: valid.password,
          options: {
            emailRedirectTo: url('auth-callback.html'),
            data: { full_name: valid.fullName, username: valid.username },
          },
        }),
      );
      // For a confirmed address Supabase reports success with no identities, and sends no email.
      if (data.user?.identities?.length === 0)
        throw Object.assign(new Error('User already registered'), {
          code: 'user_already_exists',
        });
      return data;
    },
    async resendConfirmation(email) {
      return check(
        await requireClient().auth.resend({
          type: 'signup',
          email: email.trim(),
          options: { emailRedirectTo: url('auth-callback.html') },
        }),
      );
    },
    async login(email, password) {
      return check(
        await requireClient().auth.signInWithPassword({
          email: email.trim(),
          password,
        }),
      );
    },
    async logout() {
      check(await requireClient().auth.signOut());
    },
    async reset(email) {
      return check(
        await requireClient().auth.resetPasswordForEmail(email.trim(), {
          redirectTo: url('reset-password.html'),
        }),
      );
    },
    async updatePassword(password, confirmation) {
      if (password.length < 8 || password.length > 128) throw new Error('Mật khẩu cần từ 8 đến 128 ký tự.');
      if (password !== confirmation) throw new Error('Hai mật khẩu chưa trùng khớp.');
      return check(await requireClient().auth.updateUser({ password }));
    },
    async user() {
      if (!client) return null;
      const { data, error } = await client.auth.getUser();
      if (
        error &&
        !['AuthSessionMissingError'].includes(error.name) &&
        !['refresh_token_not_found', 'refresh_token_already_used', 'session_not_found'].includes(error.code)
      )
        throw error;
      if (error) return null;
      return data?.user || null;
    },
  };
}




function status(form, text, error = false) {
  const el = $('.form-status', form);
  if (el) {
    el.textContent = text;
    el.dataset.error = String(error);
  }
}
// Browser validation bubbles follow the browser language, so the messages are written here in Vietnamese.
const vnd = (n) => new Intl.NumberFormat('vi-VN').format(n);
function problem(input) {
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
function validate(container) {
  const inputs = $$('.field :is(input, textarea)', container).filter((input) => input.willValidate);
  const wrong = inputs.filter((input) => !show(input));
  wrong[0]?.focus();
  return !wrong.length;
}
function initValidation() {
  $$('form').forEach((form) => (form.noValidate = true));
  document.addEventListener('input', ({ target }) => {
    if (target.getAttribute('aria-invalid') === 'true') show(target);
  });
}

function onForm(selector, handler) {
  const form = $(selector);
  if (!form) return;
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

function initPasswordToggles() {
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



let toastTimer;
function toast(message) {
  const element = $('.toast');
  element.textContent = message;
  element.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    element.hidden = true;
  }, 5000);
}


export function initCorelabAuth(supabase, auth){
Object.assign(auth,createAuthService(supabase,new URL('./',location.href).href));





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

function initAuth() {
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

initAuth();
}

export function initCorelabAccount(supabase, auth, lessons){






const params = new URLSearchParams(location.search);
const money = (n) => new Intl.NumberFormat('vi-VN').format(n);

const when = (value) =>
  new Date(value).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

function cell(row, value) {
  row.insertCell().textContent = value;
}
function savedSheets(rows) {
  const list = $('#history-rows');
  if (!list) return;
  list.replaceChildren(
    ...rows.map((item) => {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      const name = document.createElement('span');
      const time = document.createElement('time');
      const text = document.createElement('p');
      name.textContent = item.title;
      time.dateTime = item.created_at;
      time.textContent = when(item.created_at);
      text.textContent = item.prompt || '';
      summary.append(name, time);
      details.append(summary, text);
      // Sheets saved by the six experiments carry their number. Older entries were free-text prompts.
      const lesson = lessons.find((entry) => item.title.startsWith(`Thí nghiệm ${entry.no}:`));
      if (lesson) {
        const link = document.createElement('a');
        link.href = `./simulation.html?bai=${lesson.id}`;
        link.textContent = 'Mở lại thí nghiệm';
        const line = document.createElement('p');
        line.append(link);
        details.append(line);
      }
      return details;
    }),
  );
  $('#history-empty').hidden = rows.length > 0;
}
function transactionRows(rows) {
  const section = $('#transaction-content');
  if (!section) return;
  if (!rows.length) {
    section.innerHTML = '<p class="empty-state">Bạn chưa có khoản đóng góp nào trong tài khoản này.</p>';
    return;
  }
  section.innerHTML =
    '<div class="table-scroll" tabindex="0" role="region" aria-label="Khoản đóng góp, cuộn ngang được"><table><thead><tr><th>Thời gian</th><th>Mã phiếu</th><th>Số tiền</th><th>Trạng thái</th></tr></thead><tbody></tbody></table></div>';
  const body = section.querySelector('tbody');
  for (const item of rows) {
    const row = body.insertRow();
    cell(row, when(item.created_at));
    cell(row, item.code);
    cell(row, money(item.amount) + ' ₫');
    cell(row, item.paid_at ? 'Đã xác nhận' : 'Chờ đối soát');
  }
}

async function initAccount() {
  const page = document.body.dataset.protected;
  if (!page) return;
  if (params.get('preview') === '1') {
    $('.preview-banner').hidden = false;
    $$('.account-sidebar a').forEach((a) => (a.href += '?preview=1'));
    const profile = {
      username: 'hocsinh_mau',
      full_name: 'Tài khoản mẫu',
      email: 'mau@example.com',
    };
    $$('[data-profile]').forEach((el) => (el.textContent = profile[el.dataset.profile]));
    transactionRows([]);
    if (page === 'history')
      savedSheets([
        {
          created_at: '2026-11-19T19:00:00+07:00',
          title: 'Thí nghiệm 6: Định luật Hooke',
          prompt: 'Phiếu mẫu, chỉ dùng để xem giao diện.',
        },
      ]);
    return;
  }
  try {
    const user = await auth.user();
    if (!user) {
      location.replace('./login.html?next=' + encodeURIComponent(location.pathname.split('/').pop()));
      return;
    }
    if (page === 'profile') {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name,username')
        .eq('id', user.id)
        .maybeSingle();
      if (error) throw error;
      const profile = {
        username: data?.username || user.user_metadata?.username || '—',
        full_name: data?.full_name || user.user_metadata?.full_name || '—',
        email: user.email,
      };
      const renderProfile = () => {
        $$('[data-profile]').forEach((el) => (el.textContent = profile[el.dataset.profile]));
        $('.avatar span').textContent = (profile.full_name || 'CL')
          .split(' ')
          .filter(Boolean)
          .slice(-2)
          .map((x) => x[0])
          .join('')
          .toUpperCase();
      };
      renderProfile();
      const form = $('#profile-edit');
      if (form && data) {
        form.hidden = false;
        form.elements['profile-name'].value = profile.full_name;
        form.elements['profile-username'].value = profile.username;
        onForm('#profile-edit', async (fields) => {
          const full_name = fields.get('profile-name').trim();
          const username = fields.get('profile-username').trim();
          if (full_name.length < 2) throw new Error('Họ và tên cần ít nhất 2 ký tự.');
          const result = await supabase
            .from('profiles')
            .update({ full_name, username })
            .eq('id', user.id)
            .select('full_name,username')
            .single();
          if (result.error) throw result.error;
          Object.assign(profile, result.data);
          renderProfile();
          status(form, 'Đã lưu hồ sơ.');
        });
      }
    }
    if (page === 'transactions') {
      const { data, error } = await supabase
        .from('donation_intents')
        .select('code,amount,created_at,paid_at')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      transactionRows(data);
    }
    if (page === 'history') {
      const { data, error } = await supabase
        .from('lab_sessions')
        .select('id,title,prompt,created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      savedSheets(data || []);
    }
  } catch (e) {
    toast(authError(e));
    const content = $('.account-content');
    const el = document.createElement('p');
    el.className = 'empty-state';
    el.textContent = 'Không thể tải dữ liệu. Hãy kiểm tra kết nối rồi tải lại trang.';
    content?.append(el);
  }
}

return initAccount();
}

export function initCorelabFund(client){
// Verified fund total. The only source is corelab_fund_total(), which counts reconciled transfers.
const money = (n) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
const POLL_MS = 60_000;

/** Nuts hanging from a rubber band, one per verified donation, up to the ten in the kit. */
function nutStack(count) {
  const shown = Math.min(count, 10);
  const length = 60 + shown * 5;
  const y = 14 + length;
  const nut = (i) => {
    const top = y + 22 + i * 17;
    return `<path d="M32 ${top}l8-3h20l8 3v10l-8 3H40l-8-3z" fill="#aeb9ca" stroke="#0b2c7d" stroke-width="1.5"/><path d="M42 ${top - 3}v16M58 ${top - 3}v16" stroke="#0b2c7d" stroke-opacity=".45"/>`;
  };
  const ticks = Array.from(
    { length: 28 },
    (_, i) => `<path d="M100 ${14 + i * 10}h-${i % 5 ? 7 : 13}" stroke="#8ea6dc" stroke-width="${i % 5 ? 1 : 2}"/>`,
  ).join('');
  return `<svg viewBox="0 0 100 300" role="img" aria-label="${count ? `${shown} đai ốc treo trên sợi thun` : 'Sợi thun chưa treo đai ốc nào'}">${ticks}<path d="M0 14h100" stroke="#8ea6dc" stroke-width="2"/><path d="M50 14c-9 ${length * 0.4} -9 ${length * 0.7} 0 ${length}c9 -${length * 0.3} 9 -${length * 0.6} 0 -${length}z" fill="none" stroke="#ffad42" stroke-width="3"/><circle cx="50" cy="13" r="5" fill="#e8751a"/><path d="M50 ${y - 3}c9 0 9 10 0 11c-6 1-6 8 0 9" fill="none" stroke="#dce6fa" stroke-width="2.5"/>${Array.from({ length: shown }, (_, i) => nut(i)).join('')}</svg>`;
}

function initFund(supabase) {
  const root = document.querySelector('[data-fund]');
  if (!root) return;
  const get = (name) => root.querySelector(`[data-fund-${name}]`);
  const set = (name, text) => {
    const node = get(name);
    if (node && node.textContent !== text) node.textContent = text;
  };
  const board = root.id === 'fund-board';
  let previous = null;
  let count = 0;

  function total(value) {
    const node = get('total');
    const from = previous;
    previous = value;
    const write = (n) => (node.textContent = money(n));
    node.style.setProperty('--digits', money(value).length);
    // Only a real increase while the page is open is animated. The first figure appears as it is.
    if (from === null || from === value || matchMedia('(prefers-reduced-motion: reduce)').matches) return write(value);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1200);
      write(Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  async function loadLedger() {
    const body = root.parentElement.querySelector('#fund-ledger-rows');
    const message = root.parentElement.querySelector('#fund-ledger-status');
    if (!body || !message) return;
    try {
      const { data, error } = await supabase.rpc('corelab_fund_daily');
      if (error) throw error;
      const rows = data || [];
      body.replaceChildren(
        ...rows.map((item) => {
          const row = document.createElement('tr');
          const day = String(item.day).split('-').reverse().join('/');
          for (const value of [day, new Intl.NumberFormat('vi-VN').format(item.count), money(item.total)]) {
            row.insertCell().textContent = value;
          }
          return row;
        }),
      );
      message.textContent = rows.length
        ? 'Chỉ gồm các khoản đã được xác nhận.'
        : 'Chưa có khoản đóng góp nào được xác nhận.';
      body.closest('table').hidden = rows.length === 0;
    } catch {
      message.textContent = 'Chưa tải được sổ đóng góp. Vui lòng thử lại sau.';
    }
  }
  async function load() {
    let data = null;
    try {
      const result = supabase && (await supabase.rpc('corelab_fund_total').single());
      if (result && !result.error) data = result.data;
    } catch {
      /* Handled below as an unavailable state. */
    }
    if (!data) {
      if (previous === null) {
        set('total', 'Chưa có số liệu');
        get('total').style.setProperty('--digits', 15);
        set('count', '…');
        set('time', '…');
      }
      set(
        'note',
        previous === null
          ? 'Chưa kết nối được với sổ quỹ. Hãy tải lại trang sau ít phút.'
          : 'Mất kết nối với sổ quỹ. Đây là số liệu gần nhất.',
      );
      return;
    }
    count = Number(data.count);
    total(Number(data.total));
    set('count', new Intl.NumberFormat('vi-VN').format(count));
    set('time', new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
    set(
      'note',
      count
        ? board
          ? 'Tổng các khoản đã được ngân hàng báo có và đối soát.'
          : `Từ ${new Intl.NumberFormat('vi-VN').format(count)} lượt đóng góp.`
        : 'Chưa có khoản đóng góp nào được đối soát.',
    );
    if (get('nuts')) get('nuts').innerHTML = nutStack(count);
    if (count > 10) set('caption', 'Dây đã treo đủ 10 đai ốc của một bộ kit.');
    if (board) await loadLedger();
  }
  if (get('nuts')) get('nuts').innerHTML = nutStack(0);
  load();
  if (!board) return;
  setInterval(() => {
    if (!document.hidden) load();
  }, POLL_MS);
  const full = get('full');
  if (!document.fullscreenEnabled) full.hidden = true;
  full.addEventListener('click', () => root.requestFullscreen().catch(() => {}));
}

return initFund(client);
}

export function initCorelabDonations(client){
// Donation checkout: amount, donor details, VietQR, then confirmation from the bank reconciliation.

const currency = (n) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';

async function initLiveDonations(supabase) {
  const get = (id) => document.getElementById(id);
  const root = get('live-donation');
  if (!root) return;
  // checking, closed, open, pay or paid. The stylesheet shows the matching parts.
  const setState = (name) => (root.dataset.state = name);
  if (!supabase) return setState('closed');
  const form = get('live-donation-form');
  const note = get('live-donation-status');
  const amount = get('live-donation-amount');
  const payment = get('live-payment');
  const heading = get('live-payment-heading');
  const submit = form.querySelector('[type=submit]');
  const checkButton = get('live-payment-check');
  const copyButton = get('live-payment-copy');
  const qr = get('live-payment-qr');
  // The transfer details below the code are enough on their own when the image service is down.
  qr.addEventListener('error', () => (qr.hidden = true));
  // The random receipt ID is the only persisted value. Never store donor details or passwords.
  const receiptKey = 'corelab-receipt';
  const receipt = () => {
    try {
      return localStorage.getItem(receiptKey) || sessionStorage.getItem(receiptKey);
    } catch {
      return null;
    }
  };
  const remember = (value) => {
    for (const storage of [() => localStorage, () => sessionStorage]) {
      try {
        value ? storage().setItem(receiptKey, value) : storage().removeItem(receiptKey);
      } catch {
        /* Checkout still works when browser storage is blocked. */
      }
    }
  };
  let id = receipt() || crypto.randomUUID();
  let timer;
  let current;
  let sequence = 0;
  function step(number) {
    document.querySelectorAll('[data-donate-section]').forEach((section) => {
      section.hidden = section.disabled = Number(section.dataset.donateSection) !== number;
    });
    document.querySelectorAll('.donate-progress li').forEach((item, index) => {
      item.toggleAttribute('data-done', index + 1 < number);
      if (index + 1 === number) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
  }
  async function request(body) {
    const { data, error } = await supabase.functions.invoke('corelab-donate', {
      body,
    });
    if (error) throw error;
    return data;
  }
  function show(data) {
    current = data;
    form.hidden = true;
    payment.hidden = false;
    step(data.paid_at ? 4 : 3);
    setState(data.paid_at ? 'paid' : 'pay');
    heading.textContent = data.paid_at ? 'Đã nhận khoản đóng góp' : 'Quét mã để chuyển khoản';
    note.textContent = data.paid_at
      ? 'Ngân hàng đã báo có. Cảm ơn bạn đã góp cho bộ kit CoreLab.'
      : 'Đang chờ ngân hàng báo có. Trang tự kiểm tra lại sau mỗi 12 giây.';
    get('live-bank-name').textContent = data.bank.name;
    get('live-bank-account').textContent = data.bank.account;
    get('live-pay-amount').textContent = currency(data.amount);
    get('live-pay-code').textContent = data.code;
    const params = new URLSearchParams({
      amount: String(data.amount),
      addInfo: data.code,
    });
    const first = !qr.getAttribute('src');
    if (!data.paid_at && first)
      qr.src = 'https://img.vietqr.io/image/' + data.bank.bin + '-' + data.bank.account + '-compact2.png?' + params;
    if (data.paid_at || first) qr.hidden = Boolean(data.paid_at);
    checkButton.hidden = copyButton.hidden = Boolean(data.paid_at);
    if (data.paid_at) clearTimeout(timer);
  }
  async function poll() {
    const attempt = sequence;
    clearTimeout(timer);
    try {
      const data = await request({ action: 'status', id });
      if (sequence === attempt) show(data);
    } catch {
      if (sequence === attempt) note.textContent = 'Chưa kiểm tra được giao dịch. Bạn có thể thử lại.';
    } finally {
      if (sequence === attempt && current && !current.paid_at) timer = setTimeout(poll, 12000);
    }
  }
  try {
    const data = await request({ action: 'ready' });
    if (!data.enabled) {
      setState('closed');
      return;
    }
  } catch {
    // An unconfigured service and a network failure look the same from the browser, so the text claims neither.
    get('live-closed-title').textContent = 'Kênh đóng góp chưa sẵn sàng';
    get('live-closed-text').textContent =
      'Trang chưa kết nối được với kênh đóng góp. Bạn có thể tải lại trang sau ít phút, hoặc giúp bằng những cách này:';
    setState('closed');
    return;
  }
  setState('open');
  form.hidden = false;
  note.hidden = true;
  // Prefill from the authenticated user's profile, without overwriting typed input.
  supabase.auth
    .getUser()
    .then(async ({ data }) => {
      const user = data?.user;
      if (!user) return;
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle();
      const nameInput = get('live-donation-name');
      const emailInput = get('live-donation-email');
      if (!nameInput.value) nameInput.value = profile?.full_name || user.user_metadata?.full_name || '';
      if (!emailInput.value) emailInput.value = user.email || '';
    })
    .catch(() => {});
  const presets = [...form.querySelectorAll('[data-preset]')];
  const describe = () => {
    presets.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.preset === amount.value)));
    get('live-amount-text').textContent = amount.validity.valid ? `Bạn góp ${currency(Number(amount.value))}` : '';
  };
  amount.addEventListener('input', describe);
  presets.forEach((button) =>
    button.addEventListener('click', () => {
      amount.value = button.dataset.preset;
      amount.dispatchEvent(new Event('input', { bubbles: true }));
    }),
  );
  get('live-donation-next').addEventListener('click', () => {
    if (!validate(form.querySelector('[data-donate-section="1"]'))) return;
    step(2);
    get('live-step-amount').textContent = currency(Number(amount.value));
    get('live-donation-name').focus();
  });
  get('live-donation-back').addEventListener('click', () => {
    step(1);
    amount.focus();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.querySelector('[data-donate-section="2"]').disabled) return get('live-donation-next').click();
    if (submit.disabled || !amount.validity.valid || !validate(form)) return;
    submit.disabled = true;
    const body = {
      action: 'create',
      id,
      amount: Number(amount.value),
      name: get('live-donation-name').value,
      email: get('live-donation-email').value,
      anonymous: get('live-donation-anon').checked,
    };
    // Keep this id for retries if the request arrives but the response gets lost.
    remember(id);
    try {
      const data = await request(body);
      note.hidden = false;
      show(data);
      heading.tabIndex = -1;
      heading.focus();
      if (!data.paid_at) timer = setTimeout(poll, 12000);
    } catch {
      note.hidden = false;
      note.textContent = 'Chưa tải được mã chuyển khoản. Hãy thử lại với cùng thông tin.';
    } finally {
      submit.disabled = false;
    }
  });
  checkButton.addEventListener('click', poll);
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      note.textContent = 'Đã sao chép mã chuyển khoản. Hãy giữ nguyên mã khi chuyển tiền.';
    } catch {
      note.textContent = 'Hãy sao chép thủ công mã hiển thị ở mục Nội dung chuyển khoản.';
    }
  });
  get('live-payment-new').addEventListener('click', () => {
    sequence++;
    clearTimeout(timer);
    current = undefined;
    id = crypto.randomUUID();
    remember(null);
    qr.removeAttribute('src');
    const name = get('live-donation-name').value;
    const email = get('live-donation-email').value;
    form.reset();
    get('live-donation-name').value = name;
    get('live-donation-email').value = email;
    describe();
    setState('open');
    step(1);
    payment.hidden = note.hidden = true;
    form.hidden = false;
    amount.focus();
  });
  if (receipt()) {
    try {
      const data = await request({ action: 'status', id });
      note.hidden = false;
      show(data);
      if (!data.paid_at) timer = setTimeout(poll, 12000);
    } catch {
      /* A retry on submit will reuse the same receipt id. */
    }
  }
}

return initLiveDonations(client);
}

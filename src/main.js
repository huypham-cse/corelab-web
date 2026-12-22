import { initLiveDonations } from './features/live-donations.js';
import { initNewton } from './features/newton.js';
import './styles/story.css';
import { initStory } from './features/story.js';
import '@fontsource-variable/montserrat';
import '@fontsource/be-vietnam-pro/200.css';
import '@fontsource/be-vietnam-pro/300.css';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import './styles/main.css';
import './styles/refinements.css';
import './styles/responsive.css';
import { initMotion } from './features/motion.js';
import { auth, supabase } from './lib/supabase.js';
import { safeNext, authError } from './lib/auth-core.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const money = (n) => new Intl.NumberFormat('vi-VN').format(n);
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
function readStorage(key, fallback, storage = sessionStorage) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function saveStorage(key, data, storage = sessionStorage) {
  try {
    storage.setItem(key, JSON.stringify(data));
  } catch {
    toast('Trình duyệt chưa cho phép lưu tùy chọn.');
  }
}
function status(form, text, error = false) {
  const el = $('.form-status', form);
  if (el) {
    el.textContent = text;
    el.dataset.error = String(error);
  }
}
function onForm(selector, handler) {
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
const params = new URLSearchParams(location.search);
const next = safeNext(params.get('next'));
function setMenu(open) {
  const button = $('.mobile-menu');
  if (!button) return;
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  $('#main-nav').dataset.open = String(open);
}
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
onForm('#register-form', async (data, form) => {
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
  await auth.login(data.get('email'), data.get('password'));
  status(form, 'Đăng nhập thành công.');
  location.assign('./' + next);
});
onForm('#forgot-form', async (data, form) => {
  await auth.reset(data.get('email'));
  status(form, 'Nếu email đã được đăng ký, bạn sẽ nhận được liên kết khôi phục. Kiểm tra cả mục thư rác.');
});
onForm('#reset-form', async (data, form) => {
  if (!(await auth.user())) throw new Error('Liên kết khôi phục không hợp lệ hoặc đã hết hạn. Hãy gửi lại liên kết.');
  await auth.updatePassword(data.get('password'), data.get('confirm-password'));
  await auth.logout();
  form.reset();
  status(form, 'Đã cập nhật mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới.');
});
async function callback() {
  const element = $('#callback-status');
  if (!element) return;
  if (params.get('error') || new URLSearchParams(location.hash.slice(1)).get('error')) {
    element.textContent = 'Liên kết xác nhận không hợp lệ hoặc đã hết hạn. Hãy đăng ký hoặc yêu cầu liên kết mới.';
    return;
  }
  try {
    const user = await auth.user();
    element.textContent = user
      ? 'Email đã được xác nhận. Tài khoản của bạn đã sẵn sàng.'
      : 'Chưa tìm thấy phiên xác thực. Hãy mở lại liên kết trong email trên trình duyệt đã dùng để đăng ký.';
    if (user) {
      const a = $('.auth-form .button');
      a.href = './account.html';
      a.textContent = 'Vào tài khoản →';
    }
  } catch (e) {
    element.textContent = authError(e);
  }
}
callback();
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

function cell(row, value, tag = 'td') {
  const el = document.createElement(tag);
  el.textContent = value;
  row.append(el);
  return el;
}
function historyRows(rows) {
  const body = $('#history-rows');
  if (!body) return;
  body.replaceChildren();
  rows.forEach((item) => {
    const tr = document.createElement('tr');
    cell(tr, new Date(item.created_at).toLocaleString('vi-VN'));
    cell(tr, item.title);
    const td = cell(tr, '');
    const a = document.createElement('a');
    a.textContent = 'xem';
    a.href = './simulation.html';
    a.addEventListener('click', () => saveStorage('corelab-problem', item.prompt || item.title));
    td.append(a);
    body.append(tr);
  });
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
    '<div class="table-scroll"><table class="data-table"><thead><tr><th>Thời gian</th><th>Mã phiếu</th><th>Số tiền</th><th>Trạng thái</th></tr></thead><tbody></tbody></table></div>';
  const body = section.querySelector('tbody');
  for (const item of rows) {
    const row = body.insertRow();
    cell(row, new Date(item.created_at).toLocaleString('vi-VN'));
    cell(row, item.code);
    cell(row, money(item.amount) + ' ₫');
    cell(row, item.paid_at ? 'Đã xác nhận' : 'Chờ đối soát');
  }
}
async function protectedPage() {
  const page = document.body.dataset.protected;
  if (!page) return;
  if (params.get('preview') === '1') {
    $('.preview-banner').hidden = false;
    $$('.account-sidebar a').forEach((a) => (a.href += '?preview=1'));
    const profile = { username: 'corelab-demo', full_name: 'Học sinh CoreLab', email: 'demo@example.com' };
    $$('[data-profile]').forEach((el) => (el.textContent = profile[el.dataset.profile]));
    transactionRows([]);
    if (page === 'history')
      historyRows([
        { created_at: '2026-11-19T19:00:00+07:00', title: 'Động lực học' },
        { created_at: '2026-11-19T19:00:00+07:00', title: 'Chuyển động con lắc' },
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
      $$('[data-profile]').forEach((el) => (el.textContent = profile[el.dataset.profile]));
      $('.avatar span').textContent = (profile.full_name || 'CL')
        .split(' ')
        .filter(Boolean)
        .slice(-2)
        .map((x) => x[0])
        .join('')
        .toUpperCase();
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
      historyRows(data || []);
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
protectedPage();
onForm('#contact-form', async (data, form) => {
  const user = await auth.user();
  if (!user) {
    status(form, 'Bạn cần đăng nhập để gửi thông tin.');
    const a = document.createElement('a');
    a.href = './login.html?next=contact.html';
    a.textContent = ' Đăng nhập →';
    a.className = 'underline';
    $('.form-status', form).append(a);
    return;
  }
  const { error } = await supabase.from('contact_messages').insert({
    user_id: user.id,
    full_name: data.get('contact-name').trim(),
    email: data.get('contact-email').trim(),
    message: data.get('message').trim(),
  });
  if (error) throw error;
  status(form, 'Đã gửi thông tin. Cảm ơn bạn đã liên hệ CoreLab.');
  form.reset();
});

const themeIds = ['original', 'midnight', 'warm'];
function applyTheme(id, persist = false) {
  if (!themeIds.includes(id)) id = 'original';
  document.documentElement.dataset.theme = id;
  if (persist) saveStorage('corelab-theme', id, localStorage);
  $$('[data-theme-card]').forEach((card) => {
    const selected = card.dataset.themeCard === id;
    card.dataset.selected = String(selected);
    const b = $('button', card);
    b.textContent = selected ? 'Đang sử dụng ✓' : 'Áp dụng theme';
    b.setAttribute('aria-pressed', String(selected));
  });
  if ($('#theme-status'))
    $('#theme-status').textContent =
      `Đang dùng: ${id === 'original' ? 'CoreLab Original' : id === 'midnight' ? 'Ocean Lab' : 'Paper & Copper'}.`;
}
applyTheme(readStorage('corelab-theme', 'original', localStorage));
$$('[data-apply-theme]').forEach((button) =>
  button.addEventListener('click', () => applyTheme(button.dataset.applyTheme, true)),
);
$$('[data-copy]').forEach((button) =>
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      toast('Đã sao chép ' + button.dataset.copy);
    } catch {
      toast('Mã màu: ' + button.dataset.copy);
    }
  }),
);
$$('[data-demo-toast]').forEach((b) =>
  b.addEventListener('click', () => toast('Đây là nút mẫu trong thư viện CoreLab.')),
);
let filter = 'all';
function filterPages() {
  const query = ($('#library-search')?.value || '').toLocaleLowerCase('vi');
  let count = 0;
  $$('.page-library>a').forEach((a) => {
    a.hidden = !(
      (filter === 'all' || a.dataset.category === filter) &&
      a.textContent.toLocaleLowerCase('vi').includes(query)
    );
    if (!a.hidden) count++;
  });
  if ($('#library-empty')) $('#library-empty').hidden = count > 0;
}
$$('[data-filter]').forEach((b) =>
  b.addEventListener('click', () => {
    filter = b.dataset.filter;
    $$('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    filterPages();
  }),
);
$('#library-search')?.addEventListener('input', filterPages);
$$('[data-policy]').forEach((button) =>
  button.addEventListener('click', () => {
    const dialog = $('#policy-dialog');
    $('h2', dialog).textContent = button.dataset.policy === 'privacy' ? 'Bảo mật' : 'Điều khoản';
    $('p', dialog).textContent =
      button.dataset.policy === 'privacy'
        ? 'Thông tin đăng ký được lưu bằng Supabase Auth. Mỗi tài khoản chỉ được truy cập hồ sơ và lịch sử của chính mình. Thông tin liên hệ kê khai khi tạo phiếu đóng góp chỉ dùng cho việc đối soát của nhóm vận hành. Bạn có thể đăng xuất để kết thúc phiên trên thiết bị.'
        : 'CoreLab cung cấp mô phỏng Vật lý cho học sinh. Quỹ chỉ ghi nhận khoản chuyển khoản đã được đối soát qua Casso.';
    dialog.showModal();
  }),
);
$('.dialog-close')?.addEventListener('click', () => $('#policy-dialog').close());

async function labStart() {
  const form = $('#lab-prompt');
  if (!form) return;
  const local = readStorage('corelab-local-history', []);
  if (local.length) {
    $('#lab-recent').replaceChildren();
    local.slice(0, 5).forEach((item) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.textContent = item.title;
      a.href = './simulation.html';
      a.addEventListener('click', () => saveStorage('corelab-problem', item.prompt));
      li.append(a);
      $('#lab-recent').append(li);
    });
  }
  onForm('#lab-prompt', async (data) => {
    const prompt = data.get('problem').trim();
    if (!prompt) return;
    saveStorage('corelab-problem', prompt);
    const title = prompt.length > 70 ? prompt.slice(0, 67) + '…' : prompt;
    saveStorage('corelab-local-history', [{ title, prompt }, ...local].slice(0, 30));
    try {
      const user = await auth.user();
      if (user) {
        const { error } = await supabase.from('lab_sessions').insert({ user_id: user.id, title, prompt });
        if (error) throw error;
      }
    } catch {
      toast('Đề bài đã lưu trên thiết bị; chưa đồng bộ được lên tài khoản.');
    }
    location.assign('./simulation.html');
  });
}
labStart();
if ($('#physics-canvas'))
  import('./features/physics.js').then(({ initPhysics }) => initPhysics({ readStorage, saveStorage, toast }));

initMotion();

initStory();

initNewton(supabase);

initLiveDonations(supabase).catch(console.error);

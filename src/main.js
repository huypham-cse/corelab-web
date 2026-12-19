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
import { defaultDonation, validAmount, sanitizeDonation } from './features/donations.js';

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
function previewTransactions() {
  const section = $('#transaction-content');
  if (!section) return;
  section.innerHTML = `<h2 class="table-label">QUỸ</h2><div class="table-scroll"><table class="data-table"><thead><tr><th>Thời gian</th><th>Số tài khoản</th><th>Số tiền</th></tr></thead><tbody>${Array.from({ length: 2 }, () => '<tr><td>19:00:00 19/11/2026</td><td>08532486223</td><td>+ 1.000.000</td></tr>').join('')}</tbody></table></div><h2 class="table-label">THIẾT BỊ</h2><div class="table-scroll"><table class="data-table"><thead><tr><th>Thời gian</th><th>Dụng cụ</th><th>Số lượng</th></tr></thead><tbody><tr><td>19:00:00 19/11/2026</td><td>Thanh sắt</td><td>3</td></tr><tr><td>19:00:00 19/11/2026</td><td>Mạch điện</td><td>1</td></tr></tbody></table></div>`;
}
async function protectedPage() {
  const page = document.body.dataset.protected;
  if (!page) return;
  if (params.get('preview') === '1') {
    $('.preview-banner').hidden = false;
    $$('.account-sidebar a').forEach((a) => (a.href += '?preview=1'));
    const profile = { username: 'Ka', full_name: 'Phạm Hoàng Kim Anh', email: 'phamhoangkimanh3@gmail.com' };
    $$('[data-profile]').forEach((el) => (el.textContent = profile[el.dataset.profile]));
    previewTransactions();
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
      $('#transaction-content').innerHTML = '<div class="empty-state">Bạn chưa có giao dịch được xác minh.</div>';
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

let donation = sanitizeDonation(readStorage('corelab-donation', defaultDonation));
function updateDonation() {
  saveStorage('corelab-donation', donation);
  $$('[data-donation-total]').forEach((el) => (el.textContent = money(donation.amount)));
  const values = {
    name: donation.name,
    type: donation.name ? (donation.company ? 'Tổ chức' : 'Cá nhân') : '',
    recognition: donation.name ? (donation.anonymous ? 'Ẩn danh' : 'Công khai') : '',
    message: donation.message,
  };
  $$('[data-summary]').forEach((el) => (el.textContent = values[el.dataset.summary]));
}
if ($('.donation-page')) {
  updateDonation();
  $$('[data-amount]').forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.amount) === donation.amount));
    button.addEventListener('click', () => {
      donation.amount = Number(button.dataset.amount);
      $('#custom-amount').value = '';
      $('#amount-status').textContent = '';
      $$('[data-amount]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      updateDonation();
    });
  });
  const custom = $('#custom-amount');
  if (custom && !$$('[data-amount]').some((b) => Number(b.dataset.amount) === donation.amount))
    custom.value = donation.amount;
  custom?.addEventListener('input', () => {
    try {
      donation.amount = validAmount(custom.value);
      $('#amount-status').textContent = '';
      $$('[data-amount]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      updateDonation();
    } catch (e) {
      $('#amount-status').textContent = e.message;
    }
  });
  $('[data-next-amount]')?.addEventListener('click', (event) => {
    try {
      if (custom?.value) validAmount(custom.value);
    } catch (e) {
      event.preventDefault();
      $('#amount-status').textContent = e.message;
      custom.focus();
    }
  });
  const info = $('#donation-information');
  if (info) {
    for (const [name, key] of [
      ['donor-name', 'name'],
      ['donor-email', 'email'],
      ['donor-phone', 'phone'],
      ['message', 'message'],
    ])
      info.elements[name].value = donation[key];
    for (const name of ['company', 'anonymous', 'updates']) info.elements[name].checked = donation[name];
    info.addEventListener('input', () => {
      donation = {
        ...donation,
        name: info.elements['donor-name'].value,
        email: info.elements['donor-email'].value,
        phone: info.elements['donor-phone'].value,
        message: info.elements.message.value,
        company: info.elements.company.checked,
        anonymous: info.elements.anonymous.checked,
        updates: info.elements.updates.checked,
      };
      updateDonation();
    });
  }
  onForm('#donation-information', async () => {
    location.assign('./donate-payment.html');
  });
  $('#donation-confirm')?.addEventListener('click', () => {
    const el = $('#donation-confirm-status');
    el.textContent = donation.name
      ? 'Đã xác nhận thông tin mẫu. Chưa có thanh toán nào được thực hiện.'
      : 'Hãy nhập thông tin đóng góp ở bước 2 trước khi xác nhận.';
  });
}
$$('[data-more-donors]').forEach((b) =>
  b.addEventListener('click', () => toast('Đã hiển thị toàn bộ các dòng sao kê có trong bản thiết kế.')),
);
$('[data-sort-donors]')?.addEventListener('click', () => {
  const rows = $$('#donor-rows>.donor-row');
  $('#donor-rows').replaceChildren(...rows.reverse());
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
        ? 'Thông tin đăng ký được lưu bằng Supabase Auth. Mỗi tài khoản chỉ được truy cập hồ sơ và lịch sử của chính mình. Bạn có thể đăng xuất để kết thúc phiên trên thiết bị.'
        : 'CoreLab là website thực nghiệm học tập. Các bảng quỹ trong bản giao diện là dữ liệu minh họa. Luồng đóng góp hiện chưa thực hiện hay xác minh giao dịch tài chính.';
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

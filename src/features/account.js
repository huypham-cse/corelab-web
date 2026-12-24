import { authError } from '../lib/auth-core.js';
import { $, $$ } from '../lib/dom.js';
import { saveStorage } from '../lib/storage.js';
import { auth, supabase } from '../lib/supabase.js';
import { toast } from '../ui/toast.js';

const params = new URLSearchParams(location.search);
const money = (n) => new Intl.NumberFormat('vi-VN').format(n);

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
    '<div class="table-scroll" tabindex="0" role="region" aria-label="Bảng giao dịch, cuộn ngang được"><table class="data-table"><thead><tr><th>Thời gian</th><th>Mã phiếu</th><th>Số tiền</th><th>Trạng thái</th></tr></thead><tbody></tbody></table></div>';
  const body = section.querySelector('tbody');
  for (const item of rows) {
    const row = body.insertRow();
    cell(row, new Date(item.created_at).toLocaleString('vi-VN'));
    cell(row, item.code);
    cell(row, money(item.amount) + ' ₫');
    cell(row, item.paid_at ? 'Đã xác nhận' : 'Chờ đối soát');
  }
}

export async function initAccount() {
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

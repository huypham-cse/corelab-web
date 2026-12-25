import { authError } from '../lib/auth-core.js';
import { $, $$ } from '../lib/dom.js';
import { lessons } from '../lab/lessons.js';
import { auth, supabase } from '../lib/supabase.js';
import { toast } from '../ui/toast.js';
import { onForm, status } from '../ui/forms.js';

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

export async function initAccount() {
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

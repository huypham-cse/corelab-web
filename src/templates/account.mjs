import { accountSidebar, doc } from './components.js';

export const accountPages = {};
const account = (active, content) => `${accountSidebar(active)}<section class="account-content">${content}</section>`;
accountPages['account.html'] = doc(
  'Thông tin tài khoản',
  'account.html',
  `<div class="preview-banner" hidden>Chế độ xem giao diện. <a href="./login.html">Đăng nhập để xem tài khoản của bạn</a></div><div class="account-shell">${account('profile', '<h1>Thông tin tài khoản</h1><div class="profile-grid"><div class="avatar" aria-label="Ảnh đại diện"><span>Ảnh đại<br>diện</span></div><dl><div><dt>Tên tài khoản:</dt><dd data-profile="username">—</dd></div><div><dt>Họ và tên:</dt><dd data-profile="full_name">—</dd></div><div><dt>Gmail:</dt><dd data-profile="email">—</dd></div></dl></div>')}</div>`,
  `data-protected="profile"`,
);
accountPages['transactions.html'] = doc(
  'Giao dịch',
  'account.html',
  `<div class="preview-banner" hidden>Chế độ xem giao diện. <a href="./login.html">Đăng nhập để xem tài khoản của bạn</a></div><div class="account-shell">${account('transactions', '<h1>Giao dịch</h1><section id="transaction-content"><div class="empty-state">Đang tải giao dịch…</div></section>')}</div>`,
  `data-protected="transactions"`,
);
accountPages['history.html'] = doc(
  'Lịch sử',
  'account.html',
  `<div class="preview-banner" hidden>Chế độ xem giao diện. <a href="./login.html">Đăng nhập để xem tài khoản của bạn</a></div><div class="account-shell">${account('history', '<h1>Lịch sử</h1><div class="table-scroll" tabindex="0" role="region" aria-label="Bảng lịch sử, cuộn ngang được"><table class="data-table"><thead><tr><th scope="col">Thời gian</th><th scope="col">TÊN</th><th scope="col">CHI TIẾT</th></tr></thead><tbody id="history-rows"></tbody></table></div><p class="empty-state" id="history-empty" hidden>Bạn chưa thực hiện thí nghiệm nào. <a class="underline" href="./virtual-lab.html">Khám phá Virtual Lab</a></p>')}</div>`,
  `data-protected="history"`,
);

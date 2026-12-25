import { accountSidebar, doc, field } from './components.js';

export const accountPages = {};
const page = (title, active, heading, content) =>
  doc(
    title,
    'account.html',
    `<div class="preview-banner" hidden>Đây là bản xem giao diện với dữ liệu mẫu. <a href="./login.html">Đăng nhập để xem tài khoản của bạn</a></div><div class="account">${accountSidebar(active)}<section class="account-content"><h1>${heading}</h1>${content}</section></div>`,
    `data-protected="${active}"`,
  );
accountPages['account.html'] = page(
  'Hồ sơ',
  'profile',
  'Hồ sơ của bạn',
  `<div class="profile"><div class="avatar" aria-hidden="true"><span>CL</span></div><dl><div><dt>Họ và tên</dt><dd data-profile="full_name">…</dd></div><div><dt>Tên tài khoản</dt><dd data-profile="username">…</dd></div><div><dt>Email</dt><dd data-profile="email">…</dd></div></dl></div><form id="profile-edit" class="auth-form" hidden><h2>Chỉnh sửa hồ sơ</h2>${field('profile-name', 'Họ và tên', 'text', 'required autocomplete="name" minlength="2" maxlength="120"')}${field('profile-username', 'Tên tài khoản', 'text', 'required autocomplete="username" pattern="[a-zA-Z0-9_]{3,30}" maxlength="30"')}<p class="fine">Email dùng để đăng nhập không thay đổi tại đây.</p><p class="form-status" role="status" aria-live="polite"></p><button class="button" type="submit">Lưu thay đổi</button></form>`,
);
accountPages['transactions.html'] = page(
  'Khoản đóng góp',
  'transactions',
  'Khoản đóng góp',
  `<section id="transaction-content"><p class="empty-state">Đang tải khoản đóng góp…</p></section>`,
);
accountPages['history.html'] = page(
  'Phiếu đã lưu',
  'history',
  'Phiếu đã lưu',
  `<div id="history-rows" class="saved-sheets"></div><p class="empty-state" id="history-empty" hidden>Bạn chưa lưu phiếu nào. <a class="text-link" href="./virtual-lab.html">Chọn một thí nghiệm để bắt đầu</a></p>`,
);

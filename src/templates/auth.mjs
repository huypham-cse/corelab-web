import { doc, field, img } from './components.js';

export const authPages = {};
const password = (id, label, autocomplete = 'current-password') =>
  `<div class="password">${field(id, label, 'password', `required minlength="8" maxlength="128" autocomplete="${autocomplete}"`)}<button type="button" aria-label="Hiện mật khẩu" aria-pressed="false" data-toggle-password="${id}">Hiện</button></div>`;
const layout = (title, line, content, image = 'bao-toan-co-nang') =>
  doc(
    title,
    'account.html',
    `<section class="auth"><div class="auth-side"><p>${line}</p>${img(image, '')}</div><div class="auth-main">${content}</div></section>`,
  );
const status = '<p class="form-status" role="status" aria-live="polite"></p>';
authPages['login.html'] = layout(
  'Đăng nhập',
  'Đăng nhập để xem lại phiếu số liệu.',
  `<form id="login-form" class="auth-form"><h1>Đăng nhập</h1>${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}${password('password', 'Mật khẩu')}<p class="auth-help"><a class="text-link" href="./forgot-password.html">Quên mật khẩu?</a></p>${status}<button class="button" type="submit">Đăng nhập</button><button class="button button-quiet" id="resend-confirmation" type="button" hidden>Gửi lại email xác nhận</button><p class="auth-switch">Chưa có tài khoản? <a class="text-link" href="./register.html">Đăng ký</a></p></form>`,
);
authPages['register.html'] = layout(
  'Đăng ký',
  'Có tài khoản, bạn xem lại được phiếu trên máy khác.',
  `<form id="register-form" class="auth-form"><h1>Tạo tài khoản</h1><p>Phòng thí nghiệm ảo mở cho mọi người. Tài khoản giúp bạn lưu phiếu và xem lại trên máy khác.</p>${field('full-name', 'Họ và tên', 'text', 'required autocomplete="name" minlength="2" maxlength="120"')}${field('username', 'Tên tài khoản', 'text', 'required autocomplete="username" pattern="[a-zA-Z0-9_]{3,30}" maxlength="30" aria-describedby="username-help" data-invalid="Dùng 3 đến 30 chữ cái không dấu, số hoặc dấu gạch dưới."')}<p class="fine" id="username-help">3 đến 30 chữ cái không dấu, số hoặc dấu gạch dưới.</p>${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}${password('password', 'Mật khẩu, từ 8 ký tự', 'new-password')}${password('confirm-password', 'Nhập lại mật khẩu', 'new-password')}${status}<button class="button" type="submit">Đăng ký</button><p class="fine">Nếu CoreLab gửi email xác nhận, hãy mở liên kết trong email để hoàn tất.</p><p class="auth-switch">Đã có tài khoản? <a class="text-link" href="./login.html">Đăng nhập</a></p></form>`,
  'va-cham',
);
authPages['forgot-password.html'] = layout(
  'Quên mật khẩu',
  'Nhập email để nhận liên kết đặt lại mật khẩu.',
  `<form id="forgot-form" class="auth-form"><h1>Quên mật khẩu</h1><p>Nhập email đã đăng ký. CoreLab sẽ gửi liên kết để bạn đặt mật khẩu mới.</p>${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}${status}<button class="button" type="submit">Gửi liên kết</button><p class="auth-switch"><a class="text-link" href="./login.html">Trở về đăng nhập</a></p></form>`,
  'luc-huong-tam',
);
authPages['reset-password.html'] = layout(
  'Đặt lại mật khẩu',
  'Đặt mật khẩu mới để vào lại tài khoản.',
  `<form id="reset-form" class="auth-form"><h1>Đặt lại mật khẩu</h1><p>Trang này chỉ dùng được khi mở từ liên kết trong email khôi phục.</p>${password('password', 'Mật khẩu mới, từ 8 ký tự', 'new-password')}${password('confirm-password', 'Nhập lại mật khẩu', 'new-password')}${status}<button class="button" type="submit">Lưu mật khẩu mới</button><p class="auth-switch"><a class="text-link" href="./forgot-password.html">Gửi lại liên kết khôi phục</a></p></form>`,
  'luc-huong-tam',
);
authPages['auth-callback.html'] = layout(
  'Xác nhận tài khoản',
  'Có tài khoản, bạn xem lại được phiếu trên máy khác.',
  `<section class="auth-form"><h1>Xác nhận tài khoản</h1><p id="callback-status" role="status" aria-live="polite">Đang kiểm tra liên kết xác nhận…</p><a class="button" href="./login.html">Đăng nhập</a></section>`,
  'va-cham',
);

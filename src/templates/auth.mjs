import { doc, field, img } from './components.js';

export const authPages = {};
const password = (id, label, autocomplete = 'current-password') =>
  `<div class="password-wrap">${field(id, label, 'password', `required minlength="8" maxlength="128" autocomplete="${autocomplete}"`)}<button type="button" class="toggle-password" aria-label="Hiện mật khẩu" aria-pressed="false" data-toggle-password="${id}">Hiện</button></div>`;
const authLayout = (title, content) =>
  doc(
    title,
    'account.html',
    `<section class="auth-page"><div class="auth-art">${img('room', 'Không gian phòng thực hành')}<div class="auth-art-content">${img('neon', 'CoreLab')}<h1>Khám phá khoa học.<br>Chạm vào thực nghiệm.</h1><p>Cùng CoreLab đưa phòng thí nghiệm Vật lý đến mọi người. Bắt đầu hành trình học tập của bạn hôm nay.</p></div></div><div class="auth-container">${content}</div></section>`,
  );
authPages['login.html'] = authLayout(
  'Đăng nhập',
  `<form id="login-form" class="auth-form"><p class="eyebrow">CHÀO MỪNG TRỞ LẠI</p><h2>Đăng nhập</h2><p>Tiếp tục hành trình thực nghiệm của bạn.</p>${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}${password('password', 'Mật khẩu')}<div class="auth-links"><span>Kết nối cùng CoreLab</span><a href="./forgot-password.html">Quên mật khẩu?</a></div><p class="form-status" role="status" aria-live="polite"></p><button class="button" type="submit">Đăng nhập →</button><p class="auth-switch">Chưa có tài khoản? <a href="./register.html">Đăng ký ngay</a></p></form>`,
);
authPages['register.html'] = authLayout(
  'Đăng ký',
  `<form id="register-form" class="auth-form"><p class="eyebrow">CỘNG ĐỒNG CORELAB</p><h2>Tạo tài khoản</h2><p>Một tài khoản, vô vàn cơ hội khám phá.</p>${field('full-name', 'Họ và tên', 'text', 'required autocomplete="name" minlength="2" maxlength="120"')}${field('username', 'Tên tài khoản', 'text', 'required autocomplete="username" pattern="[a-zA-Z0-9_]{3,30}" title="Từ 3–30 chữ cái không dấu, số hoặc dấu gạch dưới" maxlength="30"')}${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}${password('password', 'Mật khẩu', 'new-password')}${password('confirm-password', 'Nhập lại mật khẩu', 'new-password')}<p class="text-xs leading-relaxed">Mật khẩu từ 8 ký tự. Sau khi đăng ký, kiểm tra email để xác nhận tài khoản.</p><p class="form-status" role="status" aria-live="polite"></p><button class="button" type="submit">Đăng ký →</button><p class="auth-switch">Đã có tài khoản? <a href="./login.html">Đăng nhập</a></p></form>`,
);
authPages['forgot-password.html'] = authLayout(
  'Quên mật khẩu',
  `<form id="forgot-form" class="auth-form"><p class="eyebrow">KHÔI PHỤC TÀI KHOẢN</p><h2>Quên mật khẩu?</h2><p>Nhập email để nhận liên kết đặt lại mật khẩu.</p>${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}<p class="form-status" role="status" aria-live="polite"></p><button class="button">Gửi liên kết khôi phục</button><p class="auth-switch"><a href="./login.html">← Trở về đăng nhập</a></p></form>`,
);
authPages['reset-password.html'] = authLayout(
  'Đặt lại mật khẩu',
  `<form id="reset-form" class="auth-form"><p class="eyebrow">BẮT ĐẦU LẠI</p><h2>Đặt lại mật khẩu</h2><p>Mở trang này từ liên kết khôi phục trong email của bạn.</p>${password('password', 'Mật khẩu mới', 'new-password')}${password('confirm-password', 'Nhập lại mật khẩu', 'new-password')}<p class="form-status" role="status" aria-live="polite"></p><button class="button">Lưu mật khẩu mới</button><p class="auth-switch"><a href="./forgot-password.html">Gửi lại liên kết khôi phục</a></p></form>`,
);
authPages['auth-callback.html'] = authLayout(
  'Xác nhận tài khoản',
  `<section class="auth-form"><p class="eyebrow">XÁC THỰC CORELAB</p><h2>Xác nhận tài khoản</h2><p id="callback-status" role="status" aria-live="polite">Đang kiểm tra liên kết xác nhận…</p><a class="button" href="./login.html">Đăng nhập</a></section>`,
);

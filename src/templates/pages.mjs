import { donate } from './donate.mjs';
import { newton, standard } from './newton.mjs';
import { story, fund } from './story.mjs';
import { doc, img, hero, description, accountSidebar, field } from './components.js';
const pages = {};
pages['newton.html'] = doc('Thí nghiệm Newton', 'virtual-lab.html', newton);
pages['experiment-standard.html'] = doc('Quy chuẩn thí nghiệm', 'virtual-lab.html', standard);
pages['index.html'] = doc('Trang chủ', 'index.html', story);
pages['fund.html'] = doc('Quỹ CoreLab', 'fund.html', fund);
pages['contact.html'] = doc(
  'Liên hệ',
  'contact.html',
  `${hero()}<section class="contact-section"><div class="contact-details"><h1>LIÊN HỆ</h1><dl><dt>Trao đổi với CoreLab</dt><dd>Dùng biểu mẫu để hỏi về bài học, bộ dụng cụ hoặc hợp tác với team.</dd></dl></div><form class="contact-form" id="contact-form"><h2>GỬI THÔNG TIN</h2>${field('contact-name', 'HỌ VÀ TÊN', 'text', 'required autocomplete="name" maxlength="120"')}${field('contact-email', 'GMAIL', 'email', 'required autocomplete="email" maxlength="254"')}<label class="field" for="contact-message"><span>LỜI NHẮN GỬI</span><textarea id="contact-message" name="message" required maxlength="5000"></textarea></label><p class="form-status" aria-live="polite"></p><button class="button" type="submit">GỬI</button></form></section>`,
);
const account = (active, content) => `${accountSidebar(active)}<section class="account-content">${content}</section>`;
pages['account.html'] = doc(
  'Thông tin tài khoản',
  'account.html',
  `<div class="preview-banner" hidden>Chế độ xem giao diện. <a href="./login.html">Đăng nhập để xem tài khoản của bạn</a></div><div class="account-shell">${account('profile', '<h1>Thông tin tài khoản</h1><div class="profile-grid"><div class="avatar" aria-label="Ảnh đại diện"><span>Ảnh đại<br>diện</span></div><dl><div><dt>Tên tài khoản:</dt><dd data-profile="username">—</dd></div><div><dt>Họ và tên:</dt><dd data-profile="full_name">—</dd></div><div><dt>Gmail:</dt><dd data-profile="email">—</dd></div></dl></div>')}</div>`,
  `data-protected="profile"`,
);
pages['transactions.html'] = doc(
  'Giao dịch',
  'account.html',
  `<div class="preview-banner" hidden>Chế độ xem giao diện. <a href="./login.html">Đăng nhập để xem tài khoản của bạn</a></div><div class="account-shell">${account('transactions', '<h1>Giao dịch</h1><section id="transaction-content"><div class="empty-state">Đang tải giao dịch…</div></section>')}</div>`,
  `data-protected="transactions"`,
);
pages['history.html'] = doc(
  'Lịch sử',
  'account.html',
  `<div class="preview-banner" hidden>Chế độ xem giao diện. <a href="./login.html">Đăng nhập để xem tài khoản của bạn</a></div><div class="account-shell">${account('history', '<h1>Lịch sử</h1><div class="table-scroll"><table class="data-table"><thead><tr><th scope="col">Thời gian</th><th scope="col">TÊN</th><th scope="col">CHI TIẾT</th></tr></thead><tbody id="history-rows"></tbody></table></div><p class="empty-state" id="history-empty" hidden>Bạn chưa thực hiện thí nghiệm nào. <a class="underline" href="./virtual-lab.html">Khám phá Virtual Lab</a></p>')}</div>`,
  `data-protected="history"`,
);
pages['virtual-lab.html'] = doc(
  'Virtual Lab',
  'virtual-lab.html',
  `<section class="project-page"><p class="story-kicker">Bài thực hành</p><h1>Virtual Lab</h1><div class="project-card"><h2>Định luật II Newton</h2><p>Dự đoán, chạy xe động lực và so sánh số liệu.</p><a class="button" href="./newton.html">Bắt đầu bài Newton</a> <a class="underline" href="./experiment-standard.html">Quy chuẩn thí nghiệm</a></div></section><section class="lab-start"><div class="lab-input-shell"><aside class="lab-history"><h2>LỊCH SỬ</h2><ol id="lab-recent">${Array.from({ length: 5 }, () => '<li><a href="./simulation.html">Đề bài 1</a></li>').join('')}</ol></aside><div class="lab-prompt"><form id="lab-prompt"><label class="sr-only" for="problem">Đề bài Vật lý</label><input class="input" id="problem" name="problem" placeholder="Nhập đề bài" required maxlength="2000"><button class="send-button" aria-label="Mở phòng thí nghiệm" type="submit">↑</button></form></div></div></section>`,
);
pages['simulation.html'] = doc(
  'Phòng thí nghiệm',
  'virtual-lab.html',
  `<section class="lab-screen"><aside class="lab-parameters"><h1>BẢNG THÔNG SỐ</h1><label class="field" for="experiment-type"><span>CHỌN LOẠI</span><select id="experiment-type" class="input"><option value="pendulum">Con lắc đơn</option><option value="projectile">Chuyển động ném xiên</option></select></label>${Array.from({ length: 7 }, (_, i) => `<div class="parameter"><label for="parameter-${i}">CỘT THÔNG SỐ ${i + 1}</label><input id="parameter-${i}" type="range" min="0" max="100" value="70" data-parameter="${i}" aria-describedby="parameter-help-${i}"><div class="range-markers"><span>0</span><output for="parameter-${i}">70</output><span>100</span></div><p id="parameter-help-${i}" class="sr-only">${['Chiều dài dây con lắc hoặc vận tốc ném', 'Góc lệch ban đầu hoặc góc ném', 'Gia tốc trọng trường', 'Thông số dự phòng theo bản thiết kế', 'Thông số dự phòng theo bản thiết kế', 'Thông số dự phòng theo bản thiết kế', 'Thông số dự phòng theo bản thiết kế'][i]}</p></div>`).join('')}</aside><section class="lab-stage" data-running="false"><h2>MÀN HÌNH</h2><canvas id="physics-canvas" width="900" height="650" aria-label="Mô phỏng con lắc hoặc ném xiên"></canvas><div class="simulation-controls"><button class="button" id="simulation-play">Chạy thí nghiệm</button><button class="button button-soft" id="simulation-reset">Đặt lại</button></div></section><aside class="lab-chat"><p id="lab-question">${description}</p><form id="lab-edit"><label class="sr-only" for="lab-edit-input">Nhập chỉnh sửa</label><input id="lab-edit-input" class="input" name="edit" placeholder="Nhập chỉnh sửa" required maxlength="2000"><button class="send-button" aria-label="Cập nhật đề bài">↑</button></form></aside><section class="lab-explanation"><h2>GIẢI BÀI &amp; GIẢI THÍCH</h2><p id="physics-explanation">${description}</p><p id="physics-metrics" aria-live="polite" class="mt-4 text-sm"></p><p class="mt-4 text-xs text-slate">Mô phỏng minh họa bằng mô hình Vật lý lý tưởng. Đề bài được lưu để bạn tự thực hành; tính năng giải bài bằng AI chưa được kết nối.</p></section></section>`,
);
for (const name of ['donate', 'donate-information', 'donate-payment', 'donate-confirm']) {
  pages[name + '.html'] = doc('Ủng hộ CoreLab', 'fund.html', donate);
}
const password = (id, label, autocomplete = 'current-password') =>
  `<div class="password-wrap">${field(id, label, 'password', `required minlength="8" maxlength="128" autocomplete="${autocomplete}"`)}<button type="button" class="toggle-password" aria-label="Hiện mật khẩu" aria-pressed="false" data-toggle-password="${id}">Hiện</button></div>`;
const authLayout = (title, content) =>
  doc(
    title,
    'account.html',
    `<section class="auth-page"><div class="auth-art">${img('room', 'Không gian phòng thực hành')}<div class="auth-art-content">${img('neon', 'CoreLab')}<h1>Khám phá khoa học.<br>Chạm vào thực nghiệm.</h1><p>Cùng CoreLab đưa phòng thí nghiệm Vật lý đến mọi người. Bắt đầu hành trình học tập của bạn hôm nay.</p></div></div><div class="auth-container">${content}</div></section>`,
  );
pages['login.html'] = authLayout(
  'Đăng nhập',
  `<form id="login-form" class="auth-form"><p class="eyebrow">CHÀO MỪNG TRỞ LẠI</p><h2>Đăng nhập</h2><p>Tiếp tục hành trình thực nghiệm của bạn.</p>${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}${password('password', 'Mật khẩu')}<div class="auth-links"><span>Kết nối cùng CoreLab</span><a href="./forgot-password.html">Quên mật khẩu?</a></div><p class="form-status" role="status" aria-live="polite"></p><button class="button" type="submit">Đăng nhập →</button><p class="auth-switch">Chưa có tài khoản? <a href="./register.html">Đăng ký ngay</a></p></form>`,
);
pages['register.html'] = authLayout(
  'Đăng ký',
  `<form id="register-form" class="auth-form"><p class="eyebrow">CỘNG ĐỒNG CORELAB</p><h2>Tạo tài khoản</h2><p>Một tài khoản, vô vàn cơ hội khám phá.</p>${field('full-name', 'Họ và tên', 'text', 'required autocomplete="name" minlength="2" maxlength="120"')}${field('username', 'Tên tài khoản', 'text', 'required autocomplete="username" pattern="[a-zA-Z0-9_]{3,30}" title="Từ 3–30 chữ cái không dấu, số hoặc dấu gạch dưới" maxlength="30"')}${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}${password('password', 'Mật khẩu', 'new-password')}${password('confirm-password', 'Nhập lại mật khẩu', 'new-password')}<p class="text-xs leading-relaxed">Mật khẩu từ 8 ký tự. Sau khi đăng ký, kiểm tra email để xác nhận tài khoản.</p><p class="form-status" role="status" aria-live="polite"></p><button class="button" type="submit">Đăng ký →</button><p class="auth-switch">Đã có tài khoản? <a href="./login.html">Đăng nhập</a></p></form>`,
);
pages['forgot-password.html'] = authLayout(
  'Quên mật khẩu',
  `<form id="forgot-form" class="auth-form"><p class="eyebrow">KHÔI PHỤC TÀI KHOẢN</p><h2>Quên mật khẩu?</h2><p>Nhập email để nhận liên kết đặt lại mật khẩu.</p>${field('email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}<p class="form-status" role="status" aria-live="polite"></p><button class="button">Gửi liên kết khôi phục</button><p class="auth-switch"><a href="./login.html">← Trở về đăng nhập</a></p></form>`,
);
pages['reset-password.html'] = authLayout(
  'Đặt lại mật khẩu',
  `<form id="reset-form" class="auth-form"><p class="eyebrow">BẮT ĐẦU LẠI</p><h2>Đặt lại mật khẩu</h2><p>Mở trang này từ liên kết khôi phục trong email của bạn.</p>${password('password', 'Mật khẩu mới', 'new-password')}${password('confirm-password', 'Nhập lại mật khẩu', 'new-password')}<p class="form-status" role="status" aria-live="polite"></p><button class="button">Lưu mật khẩu mới</button><p class="auth-switch"><a href="./forgot-password.html">Gửi lại liên kết khôi phục</a></p></form>`,
);
pages['auth-callback.html'] = authLayout(
  'Xác nhận tài khoản',
  `<section class="auth-form"><p class="eyebrow">XÁC THỰC CORELAB</p><h2>Xác nhận tài khoản</h2><p id="callback-status" role="status" aria-live="polite">Đang kiểm tra liên kết xác nhận…</p><a class="button" href="./login.html">Đăng nhập</a></section>`,
);
const library = [
  ['newton.html', 'Thí nghiệm Newton', 'Lực, khối lượng và gia tốc', 'lab'],
  ['experiment-standard.html', 'Quy chuẩn thí nghiệm', 'Biên soạn và kiểm định', 'lab'],
  ['index.html', 'Trang chủ', 'Trang giới thiệu dự án', 'website'],
  ['virtual-lab.html', 'Virtual Lab', 'Nhập đề bài & lịch sử', 'lab'],
  ['simulation.html', 'Phòng thí nghiệm', 'Thông số & mô phỏng', 'lab'],
  ['fund.html', 'Quỹ CoreLab', 'Bảng sao kê gây quỹ', 'website'],
  ['contact.html', 'Liên hệ', 'Thông tin & biểu mẫu', 'website'],
  ['account.html?preview=1', 'Thông tin tài khoản', 'Xem giao diện', 'account'],
  ['transactions.html?preview=1', 'Giao dịch', 'Xem giao diện', 'account'],
  ['history.html?preview=1', 'Lịch sử học tập', 'Xem giao diện', 'account'],
  ['donate.html', 'Đóng góp · Số tiền', 'Bước 1 / 4', 'fund'],
  ['donate-information.html', 'Đóng góp · Thông tin', 'Bước 2 / 4', 'fund'],
  ['donate-payment.html', 'Đóng góp · Thanh toán', 'Bước 3 / 4', 'fund'],
  ['donate-confirm.html', 'Đóng góp · Xác nhận', 'Bước 4 / 4', 'fund'],
  ['login.html', 'Đăng nhập', 'Supabase Auth', 'auth'],
  ['register.html', 'Đăng ký', 'Supabase Auth', 'auth'],
  ['forgot-password.html', 'Quên mật khẩu', 'Khôi phục qua email', 'auth'],
  ['reset-password.html', 'Đặt lại mật khẩu', 'Đổi mật khẩu an toàn', 'auth'],
];
pages['themes.html'] = doc(
  'Thư viện theme',
  'themes.html',
  `<div class="theme-page"><header class="theme-header"><div><p class="eyebrow">CORELAB DESIGN LIBRARY · 01</p><h1>Khoa học có<br>màu sắc riêng.</h1><p>Thư viện giao diện cho hành trình thực nghiệm. Khám phá theme, bảng màu và những thành phần tạo nên CoreLab.</p></div><a class="button button-quiet" href="./index.html">Xem website ↗</a></header><section class="theme-section"><h2>Chọn không gian của bạn</h2><div class="theme-grid">${[
    [
      'original',
      'CoreLab Original',
      'Xanh navy, trắng và sắc xanh của sự khám phá.',
      'hero',
      ['#0B1F5C', '#2563EB', '#DCE6F8', '#F1F6FF'],
      'Nguyên bản',
    ],
    [
      'midnight',
      'Ocean Lab',
      'Một không gian xanh đại dương, tập trung vào sự tĩnh lặng và chiều sâu.',
      'room',
      ['#14213D', '#0891B2', '#D5EDF4', '#EEF8FB'],
      'Biến thể',
    ],
    [
      'warm',
      'Paper & Copper',
      'Màu giấy và đồng ấm áp, lấy cảm hứng từ sổ tay thực nghiệm.',
      'kit',
      ['#483629', '#B85C2B', '#F0E2CF', '#FCF8F1'],
      'Biến thể',
    ],
  ]
    .map(
      ([id, name, text, picture, colors, badge]) =>
        `<article class="theme-card" data-theme-card="${id}"><div class="theme-card-image">${img(picture, name, '', 'loading="lazy"')}<span>${badge}</span></div><div class="theme-card-content"><h3>${name}</h3><p>${text}</p><div class="theme-swatches">${colors.map((c) => `<i style="--swatch:${c}" aria-label="${c}"></i>`).join('')}</div><button class="button" data-apply-theme="${id}">Áp dụng theme</button></div></article>`,
    )
    .join(
      '',
    )}</div><p class="mt-4 text-sm" id="theme-status" role="status">Theme gốc được chọn mặc định.</p></section><section class="theme-section"><h2>Bảng màu gốc</h2><div class="color-grid">${[
    ['Navy', '#0B1F5C'],
    ['Primary', '#2563EB'],
    ['Soft', '#DCE6F8'],
    ['Surface', '#F1F6FF'],
    ['Slate', '#334066'],
  ]
    .map(
      ([name, hex]) =>
        `<article class="color-chip"><button style="--swatch:${hex};--ink:${['Soft', 'Surface'].includes(name) ? '#0b1f5c' : 'white'}" data-copy="${hex}" aria-label="Sao chép mã màu ${hex}">⧉</button><p>${name}<code>${hex}</code></p></article>`,
    )
    .join(
      '',
    )}</div></section><section class="theme-section"><h2>Chữ &amp; thành phần giao diện</h2><div class="component-grid"><article class="component-panel"><h3>01 / Typography</h3><p class="type-large">Montserrat<br>Aa Bb Cc 0123</p><p class="type-body">Be Vietnam Pro — Khoa học bắt đầu từ những câu hỏi. Học đi đôi với hành.</p></article><article class="component-panel"><h3>02 / Buttons &amp; States</h3><div class="flex flex-wrap gap-3"><button class="button" data-demo-toast>Bắt đầu khám phá ↗</button><button class="button button-soft" data-demo-toast>Tìm hiểu thêm</button><button class="button button-quiet" data-demo-toast>Quay lại</button><button class="button" disabled>Đang xử lý…</button></div><div class="progress mt-8" role="progressbar" aria-label="Tiến độ mẫu" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"><span></span></div></article><article class="component-panel"><h3>03 / Form</h3>${field('theme-email', 'Email', 'email', 'placeholder="ban@example.com"')}<label class="checkbox mt-5"><input type="checkbox" checked>Nhận tin từ cộng đồng CoreLab</label></article><article class="component-panel"><h3>04 / Card</h3><article class="stat-card bg-surface border border-soft">${img('hand')}<strong>100</strong><h3>Bộ kit đã được trao tận tay</h3><p>Bộ kit thực nghiệm từ đồ tái chế và quyên góp</p></article></article></div></section><section class="theme-section" id="screens"><div class="flex flex-wrap items-center justify-between gap-4 mb-6"><h2 class="text-2xl font-bold">Thư viện các trang</h2><div class="theme-toolbar" role="group" aria-label="Lọc trang">${[
    ['all', 'Tất cả'],
    ['website', 'Website'],
    ['lab', 'Virtual Lab'],
    ['account', 'Tài khoản'],
    ['fund', 'Đóng góp'],
    ['auth', 'Xác thực'],
  ]
    .map(([id, label]) => `<button data-filter="${id}" aria-pressed="${id === 'all'}">${label}</button>`)
    .join(
      '',
    )}</div></div><label class="sr-only" for="library-search">Tìm trang</label><input class="input library-filter" id="library-search" type="search" placeholder="Tìm trang trong thư viện…"><div class="page-library">${library.map(([url, name, detail, category]) => `<a href="./${url}" data-category="${category}"><span><b>${name}</b><small>${detail}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div><p id="library-empty" class="empty-state" hidden>Không tìm thấy trang phù hợp.</p></section></div>`,
);
export default pages;

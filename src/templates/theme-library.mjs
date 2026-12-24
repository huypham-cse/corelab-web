import { doc, field, img } from './components.js';

export const themePages = {};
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
themePages['themes.html'] = doc(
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
        `<article class="theme-card" data-theme-card="${id}"><div class="theme-card-image">${img(picture, name, '', 'loading="lazy"')}<span>${badge}</span></div><div class="theme-card-content"><h3>${name}</h3><p>${text}</p><div class="theme-swatches">${colors.map((c) => `<i style="--swatch:${c}" role="img" aria-label="${c}"></i>`).join('')}</div><button class="button" data-apply-theme="${id}">Áp dụng theme</button></div></article>`,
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

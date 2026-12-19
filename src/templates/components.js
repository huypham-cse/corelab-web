export const assets = {
  logo: 'figma-521a5c2ad9a9.png',
  home: 'figma-b4e6b75a3e00.png',
  lab: 'figma-b9be72523926.png',
  bank: 'figma-1385faca7fac.png',
  phone: 'figma-a4f2e5085e7a.png',
  settings: 'figma-5051a6e5c652.png',
  white: 'figma-fc6c752b269b.png',
  hero: 'figma-8f4d7e03a825.png',
  neon: 'figma-15b86ae8a08b.png',
  kit: 'figma-236ae64bd3bf.png',
  room: 'figma-139fdefdb4c1.png',
  education: 'figma-7303731044cb.png',
  hand: 'figma-5a24452fbed5.png',
  code: 'figma-2c894ec7168e.png',
  account: 'figma-1242e54bf6c7.png',
  money: 'figma-3bb040647d91.png',
  history: 'figma-2a95ce01f360.png',
};
export const img = (name, alt = '', cls = '', extra = '') =>
  `<img src="./assets/${assets[name]}" alt="${alt}" class="${cls}" ${extra}>`;
export const description =
  'Hệ thống phòng thí nghiệm Vật lý ảo và giáo trình tương tác chuẩn hóa dành cho học sinh, giáo viên và cộng đồng đam mê khoa học thực nghiệm.';
export const nav = (active = '') =>
  `<a class="skip-link" href="#main">Đến nội dung chính</a><header class="site-header"><div class="nav-inner"><a class="brand" href="./index.html" aria-label="CoreLab — Trang chủ">${img('logo', 'CoreLab')}</a><button class="mobile-menu" aria-label="Mở menu" aria-expanded="false" aria-controls="main-nav">☰</button><nav id="main-nav" aria-label="Điều hướng chính">${[
    ['index.html', 'home', 'Trang chủ'],
    ['virtual-lab.html', 'lab', 'Virtual Lab'],
    ['fund.html', 'bank', 'Quỹ CoreLab'],
    ['contact.html', 'phone', 'Liên hệ'],
    ['themes.html', 'code', 'Thư viện UI'],
    ['account.html', 'settings', 'Tài khoản'],
  ]
    .map(
      ([url, icon, label]) =>
        `<a href="./${url}" ${active === url ? 'aria-current="page"' : ''}>${img(icon)}<span>${label}</span></a>`,
    )
    .join('')}</nav></div></header>`;
export const footer = () =>
  `<footer class="site-footer"><div class="footer-grid"><section class="footer-brand"><a href="./index.html" class="footer-logo">${img('white')}<strong>CoreLab</strong></a><p class="tagline">"Bring Physics Experiment to Everyone"</p><p class="footer-description">${description}</p></section><section><h2>KHÁM PHÁ TÀI LIỆU</h2><a href="./virtual-lab.html">Cơ học &amp; Động học 10</a><a href="./virtual-lab.html">Phòng thí nghiệm vật lí</a><a href="./themes.html" class="theme-link">Thư viện theme ↗</a></section><section><h2>DỰ ÁN VÀ CỘNG ĐỒNG</h2><a href="./index.html#about">Thông tin dự án</a><a href="./donate.html">Đóng góp thiết bị &amp; Tài trợ</a><a href="./fund.html">Bảng thống kê quỹ</a><a href="./contact.html">Liên hệ</a></section></div><div class="footer-bottom"><button data-policy="terms">Điều khoản</button><span>•</span><button data-policy="privacy">Bảo mật</button><span>⌄</span></div></footer>`;
export const hero = (mini = false) =>
  `<section class="hero" aria-label="Phòng thí nghiệm CoreLab">${img('hero', 'Bàn thực hành Vật lý với thiết bị đo, máy hiện sóng và con lắc', 'hero-background', 'fetchpriority="high"')}${img('neon', 'CoreLab — Bring Physics Experiment to Everyone', 'hero-neon')}${mini ? fundPanel(true) : ''}</section>`;
const donors = ['Mã Thế Kiệt', 'Phạm Hoàng Kim Anh', 'Phạm Huỳnh Gia Huy'];
export const fundPanel = (mini = false) =>
  `<section class="fund-panel ${mini ? 'fund-mini' : ''}" aria-labelledby="fund-title"><h${mini ? '2' : '1'} id="fund-title">BẢNG SAO KÊ GÂY QUỸ</h${mini ? '2' : '1'}><div class="fund-metrics"><div><span>Đã huy động:</span><strong>15.000.000 đ</strong></div><p>Mục tiêu: <b>30.000.000 đ</b></p></div><div class="progress-caption">50%</div><div class="progress" role="progressbar" aria-label="Tiến độ gây quỹ" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"><span></span></div><div class="donor-table">${mini ? '' : `<div class="donor-head"><button data-sort-donors>THỐNG KÊ <span>▾</span></button><strong>LỜI NHẮN <span>▾</span></strong></div>`}<div id="donor-rows">${donors.map((name, i) => `<div class="donor-row"><div><b>${name}</b><small>19/11/2026 19:00:00</small></div><strong>+ 2.000.000 đ</strong>${mini ? '' : `<p>${['Chúc các bạn thành công nha', 'Mình góp quỹ một tí nè', 'Chung tay gây quỹ'][i]}</p>`}</div>`).join('')}</div></div><div class="fund-actions">${mini ? '<a class="button" href="./fund.html">Xem toàn bộ thu chi</a>' : '<button class="button" data-more-donors>Xem thêm</button><a class="button button-soft" href="./donate.html">Tham gia</a>'}</div></section>`;
export const accountSidebar = (active) =>
  `<aside class="account-sidebar"><h2>QUẢN LÍ</h2><p>Tài khoản</p><a href="./account.html" ${active === 'profile' ? 'aria-current="page"' : ''}>${img('account')}Thông tin tài khoản</a><a href="./transactions.html" ${active === 'transactions' ? 'aria-current="page"' : ''}>${img('money')}Giao dịch</a><p>Học tập</p><a href="./history.html" ${active === 'history' ? 'aria-current="page"' : ''}>${img('history')}Lịch sử</a><button class="signout" data-signout>Đăng xuất ↗</button></aside>`;
export const field = (name, label, type = 'text', extra = '') =>
  `<label class="field" for="${name}"><span>${label}</span><input id="${name}" name="${name}" type="${type}" ${extra}></label>`;
export const steps = (current) =>
  `<ol class="donation-steps" aria-label="Các bước đóng góp">${['Số tiền', 'Thông tin', 'Thanh toán', 'Xác nhận'].map((name, i) => `<li class="${current === i + 1 ? 'active' : ''}"><a href="./${['donate.html', 'donate-information.html', 'donate-payment.html', 'donate-confirm.html'][i]}" ${current === i + 1 ? 'aria-current="step"' : ''}><b>${i + 1}</b><span>${name}</span></a></li>`).join('')}</ol>`;
export const summary = () =>
  `<aside class="donation-summary"><h2>TÓM TẮT THÔNG TIN</h2><dl>${[
    ['name', 'Người đóng góp'],
    ['type', 'Tư cách'],
    ['recognition', 'Ghi nhận'],
    ['message', 'Lời nhắn'],
  ]
    .map(([key, label]) => `<div><dt>${label}</dt><dd data-summary="${key}"></dd></div>`)
    .join(
      '',
    )}</dl><div class="donation-total"><b>TỔNG TIỀN</b><strong data-donation-total>500.000</strong></div></aside>`;
export const doc = (title, active, content, body = '') =>
  `<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0B1F5C"><meta name="description" content="CoreLab — Phòng thí nghiệm Vật lý ảo, bộ kit thực nghiệm và cộng đồng học tập."><title>${title} | CoreLab</title><link rel="icon" type="image/png" href="./assets/${assets.lab}"></head><body ${body}>${nav(active)}<main id="main">${content}</main>${footer()}<div class="toast" role="status" aria-live="polite" hidden></div><dialog id="policy-dialog"><button class="dialog-close" aria-label="Đóng">×</button><h2></h2><p></p></dialog><script type="module" src="../src/main.js"></script></body></html>`;

import { images } from './images.mjs';

export const img = (name, alt = '', cls = '', extra = '') => {
  const [width, height] = images[name].size;
  return `<img src="./assets/web/${name}.webp" width="${width}" height="${height}" alt="${alt}" class="${cls}" ${extra}>`;
};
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
  `<footer class="site-footer"><div class="footer-grid"><section class="footer-brand"><a href="./index.html" class="footer-logo">${img('white', '', '', 'loading="lazy"')}<strong>CoreLab</strong></a><p class="tagline">"Bring Physics Experiment to Everyone"</p><p class="footer-description">${description}</p></section><section><h2>KHÁM PHÁ TÀI LIỆU</h2><a href="./virtual-lab.html">Cơ học &amp; Động học 10</a><a href="./virtual-lab.html">Phòng thí nghiệm vật lí</a><a href="./themes.html" class="theme-link">Thư viện theme ↗</a></section><section><h2>DỰ ÁN VÀ CỘNG ĐỒNG</h2><a href="./index.html#about">Thông tin dự án</a><a href="./donate.html">Đóng góp thiết bị &amp; Tài trợ</a><a href="./fund.html">Bảng thống kê quỹ</a><a href="./contact.html">Liên hệ</a></section></div><div class="footer-bottom"><button data-policy="terms">Điều khoản</button><span>•</span><button data-policy="privacy">Bảo mật</button><span>⌄</span></div></footer>`;
export const hero = () =>
  `<section class="hero" aria-label="Phòng thí nghiệm CoreLab">${img('hero', 'Bàn thực hành Vật lý với thiết bị đo, máy hiện sóng và con lắc', 'hero-background', 'fetchpriority="high"')}${img('neon', 'CoreLab — Bring Physics Experiment to Everyone', 'hero-neon')}</section>`;
export const accountSidebar = (active) =>
  `<aside class="account-sidebar"><h2>QUẢN LÍ</h2><p>Tài khoản</p><a href="./account.html" ${active === 'profile' ? 'aria-current="page"' : ''}>${img('account')}Thông tin tài khoản</a><a href="./transactions.html" ${active === 'transactions' ? 'aria-current="page"' : ''}>${img('money')}Giao dịch</a><p>Học tập</p><a href="./history.html" ${active === 'history' ? 'aria-current="page"' : ''}>${img('history')}Lịch sử</a><button class="signout" data-signout>Đăng xuất ↗</button></aside>`;
export const field = (name, label, type = 'text', extra = '') =>
  `<label class="field" for="${name}"><span>${label}</span><input id="${name}" name="${name}" type="${type}" ${extra}></label>`;
export const doc = (title, active, content, body = '') =>
  `<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0B1F5C"><meta name="description" content="CoreLab — Phòng thí nghiệm Vật lý ảo, bộ kit thực nghiệm và cộng đồng học tập."><title>${title} | CoreLab</title><link rel="icon" type="image/png" href="./assets/web/favicon.png"></head><body ${body}>${nav(active)}<main id="main">${content}</main>${footer()}<div class="toast" role="status" aria-live="polite" hidden></div><dialog id="policy-dialog" aria-labelledby="policy-title"><button class="dialog-close" aria-label="Đóng">×</button><h2 id="policy-title"></h2><p></p></dialog><script type="module" src="../src/main.js"></script></body></html>`;

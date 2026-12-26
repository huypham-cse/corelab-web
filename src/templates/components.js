// Shared HTML: page shell, header, footer, form fields and the experiment list used on several pages.
import { images } from './images.mjs';

export const img = (name, alt = '', cls = '', extra = '') => {
  const { size, type = 'webp' } = images[name];
  return `<img src="./assets/web/${name}.${type}" width="${size[0]}" height="${size[1]}" alt="${alt}"${cls ? ` class="${cls}"` : ''} ${extra}>`;
};
// The two files that every page needs, asked for before the stylesheet names them.
const fonts = ['vietnamese', 'latin']
  .map(
    (set) =>
      `<link rel="preload" as="font" type="font/woff2" crossorigin href="../node_modules/@fontsource-variable/montserrat/files/montserrat-${set}-wght-normal.woff2">`,
  )
  .join('');

export const description =
  'CoreLab là bộ kit và phòng thí nghiệm ảo giúp học sinh lớp 10 tự lắp, tự đo sáu thí nghiệm cơ học.';

// One sentence for search results and link previews, by page title.
const descriptions = {
  'Bộ kit thí nghiệm Vật lí 10':
    'Mở thử hộp kit 30 × 20 × 5 cm của CoreLab: hai xe lăn bìa, đai ốc, dây thun, bảng đo và sổ tay cho sáu thí nghiệm cơ học lớp 10.',
  'Phòng thí nghiệm ảo':
    'Sáu thí nghiệm cơ học lớp 10 trên mô hình 3D. Bạn tự dự đoán, lắp, đo và rút ra kết luận, không cần tài khoản.',
  'Thí nghiệm':
    'Làm thí nghiệm theo bảy bước trên mô hình 3D, tự đọc số đo và điền phiếu số liệu như trong sổ tay CoreLab.',
  'Định luật II Newton':
    'Bài mở rộng: đổi lực kéo và khối lượng của xe để xem gia tốc thay đổi thế nào, khoảng 15 phút.',
  'Quy chuẩn thí nghiệm': 'Cách CoreLab soạn một bài thí nghiệm, dành cho giáo viên và người muốn viết thêm bài.',
  'Quỹ bộ kit': 'Tổng số tiền quỹ bộ kit CoreLab đã nhận và cách mỗi khoản góp được xác nhận với ngân hàng.',
  'Ủng hộ bộ kit': 'Góp tiền làm bộ kit thí nghiệm Vật lí 10 cho lớp học bằng mã QR điền sẵn số tiền và ghi chú.',
  'Liên hệ': 'Hỏi về bộ kit, báo thiếu món, dùng CoreLab trong lớp hoặc nhờ kiểm tra khoản góp.',
  'Đăng nhập': 'Đăng nhập CoreLab để xem lại phiếu số liệu đã lưu.',
  'Đăng ký': 'Tạo tài khoản CoreLab để lưu phiếu số liệu và xem lại trên máy khác.',
  'Quên mật khẩu': 'Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu CoreLab.',
  'Đặt lại mật khẩu': 'Đặt mật khẩu mới cho tài khoản CoreLab từ liên kết trong email.',
  'Xác nhận tài khoản': 'Xác nhận email để hoàn tất tài khoản CoreLab.',
  'Hồ sơ': 'Xem và sửa thông tin tài khoản CoreLab của bạn.',
  'Phiếu đã lưu': 'Các phiếu số liệu bạn đã lưu vào tài khoản CoreLab.',
  'Khoản đóng góp': 'Các khoản bạn đã góp cho quỹ bộ kit CoreLab và trạng thái của từng khoản.',
  'Không tìm thấy trang này': 'Địa chỉ này không có trên trang CoreLab.',
  'Hệ thống thiết kế': 'Màu, chữ và thành phần giao diện của trang CoreLab, dành cho người làm web.',
};
const site = 'https://huypham-cse.github.io/corelab-web/'; // Link previews need an absolute image address.

const links = [
  ['index.html', 'Bộ kit'],
  ['virtual-lab.html', 'Phòng thí nghiệm ảo'],
  ['fund.html', 'Quỹ CoreLab'],
  ['contact.html', 'Liên hệ'],
  ['account.html', 'Tài khoản'],
];
export const nav = (active = '') =>
  `<a class="skip-link" href="#main">Đến nội dung chính</a><header class="site-header"><a class="brand" href="./index.html" aria-label="CoreLab, trang chủ">${img('emblem', '')}<span>CoreLab</span></a><button class="menu-button" type="button" aria-label="Mở menu" aria-expanded="false" aria-controls="main-nav"><i></i><i></i></button><nav id="main-nav" aria-label="Điều hướng chính">${links
    .map(([url, label]) => `<a href="./${url}"${active === url ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('')}<a class="nav-give" href="./donate.html">Ủng hộ</a></nav></header>`;

export const footer = () =>
  `<footer class="site-footer"><div class="footer-top">${img('wordmark', 'CoreLab, Bring Physics Experiments to Everyone', 'footer-mark', 'loading="lazy"')}<nav aria-label="Các bài thí nghiệm"><h2>Sáu thí nghiệm</h2>${experiments.map((e) => `<a href="./simulation.html?bai=${e.id}">${e.name}</a>`).join('')}</nav><nav aria-label="Dự án"><h2>Dự án</h2><a href="./index.html#su-menh">Vì sao có CoreLab</a><a href="./fund.html">Quỹ bộ kit</a><a href="./donate.html">Ủng hộ</a><a href="./contact.html">Liên hệ</a></nav><nav aria-label="Học thêm"><h2>Học thêm</h2><a href="./virtual-lab.html">Phòng thí nghiệm ảo</a><a href="./newton.html">Bài mở rộng: định luật II Newton</a></nav></div><div class="page-foot"><p>OPC 2026 · Dự án cộng đồng · <span lang="en">Bring Physics Experiments to Everyone</span></p><p><button type="button" data-policy="terms">Điều khoản</button> <button type="button" data-policy="privacy">Bảo mật</button></p></div></footer>`;

export const accountSidebar = (active) =>
  `<aside class="account-sidebar" aria-label="Quản lí tài khoản">${[
    ['account.html', 'profile', 'Hồ sơ'],
    ['history.html', 'history', 'Phiếu đã lưu'],
    ['transactions.html', 'transactions', 'Khoản đóng góp'],
  ]
    .map(([url, id, label]) => `<a href="./${url}"${active === id ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('')}<button class="signout" type="button" data-signout>Đăng xuất</button></aside>`;
export const field = (name, label, type = 'text', extra = '') =>
  `<label class="field" for="${name}"><span>${label}</span><input id="${name}" name="${name}" type="${type}" ${extra}></label>`;

/** `head` adds tags to <head>; `body` adds attributes to <body>; `header` and `about` replace the shared ones. */
export const doc = (
  title,
  active,
  content,
  body = '',
  { head = '', foot = true, header = nav(active), about = descriptions[title] || description } = {},
) =>
  `<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b2c7d"><meta name="description" content="${about}"><meta property="og:type" content="website"><meta property="og:site_name" content="CoreLab"><meta property="og:locale" content="vi_VN"><meta property="og:title" content="${title}"><meta property="og:description" content="${about}"><meta property="og:image" content="${site}assets/web/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Hộp kit thí nghiệm Vật lí 10 của CoreLab"><meta name="twitter:card" content="summary_large_image"><style>@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style><title>${title} | CoreLab</title><link rel="icon" type="image/png" href="./assets/web/favicon.png">${fonts}${head}<script>document.documentElement.classList.add('js')</script></head><body ${body}>${header}<main id="main">${content}</main>${foot ? footer() : ''}<div class="toast" role="status" aria-live="polite" hidden></div><dialog id="policy-dialog" aria-labelledby="policy-title"><button class="dialog-close" type="button" aria-label="Đóng">×</button><h2 id="policy-title"></h2><p></p></dialog><script type="module" src="../src/main.js"></script></body></html>`;

// Line icons redrawn from the lid of the box.
const icon = (body) =>
  `<svg class="lid-icon" viewBox="0 0 64 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const warm = (body) => `<g class="warm">${body}</g>`;
export const experiments = [
  {
    id: 'moment-luc',
    name: 'Moment lực',
    book: 'Bài 21',
    pages: 'tr. 83–85',
    hook: 'Vì sao một đai ốc giữ thăng bằng được với hai đai ốc?',
    idea: 'Trượt móc dọc theo thước cho tới khi thước nằm ngang, rồi so sánh hai tích n·d.',
    alt: 'Thước nhựa treo ở điểm C trên bảng đo, hai đai ốc bên trái và một đai ốc bên phải',
    icon: icon(
      `<circle cx="32" cy="5" r="2.5"/><path d="M32 8v9M8 17h48v9H8zM18 26v-4M26 26v-4M40 26v-4"/>${warm('<circle cx="20" cy="34" r="4"/><circle cx="20" cy="42" r="4"/><circle cx="48" cy="34" r="4"/>')}`,
    ),
  },
  {
    id: 'tong-hop-luc',
    name: 'Tổng hợp lực',
    book: 'Bài 22',
    pages: 'tr. 86–89',
    hook: 'Hai vòng thun cùng kéo một vật. Lực tổng hợp lớn bao nhiêu?',
    idea: 'Dùng hai vòng thun làm lực kế, đo góc giữa chúng rồi dựng hình bình hành.',
    alt: 'Hai vòng thun ghim trên bảng đo cùng giữ một chuỗi tám đai ốc, có thước đo độ ở nút O',
    icon: icon(
      `<path d="M32 44L12 20M32 44L52 20M12 28v-8h8M52 28v-8h-8"/><path d="M12 20L32 6L52 20" stroke-dasharray="4 5"/>${warm('<path d="M32 44V10M26 16l6-7l6 7"/>')}`,
    ),
  },
  {
    id: 'bao-toan-co-nang',
    name: 'Bảo toàn cơ năng',
    book: 'Bài 26',
    pages: 'tr. 102–105',
    hook: 'Thêm đai ốc lên xe, xe có xuống dốc nhanh hơn?',
    idea: 'Thả xe trên tấm nền kê nghiêng, tua video quay chậm để tính tốc độ.',
    alt: 'Xe lăn bằng bìa carton trên tấm nền in thước kê lên chồng sách',
    icon: icon(
      `<path d="M8 8v34h50z"/>${warm('<path d="M22 8l18 10l-5 9l-18-10z"/><circle cx="20" cy="20" r="2.6"/><circle cx="32" cy="27" r="2.6"/>')}`,
    ),
  },
  {
    id: 'va-cham',
    name: 'Va chạm mềm và đàn hồi',
    book: 'Bài 29, 30',
    pages: 'tr. 113–118',
    hook: 'Hai xe dính vào nhau. Tốc độ còn lại bao nhiêu?',
    idea: 'Cho hai xe đụng nhau, lần đầu dán băng gai, lần sau căng dây thun.',
    alt: 'Hai xe lăn đánh số 1 và 2 trước tấm nền dựng đứng làm thước',
    icon: icon(
      `<path d="M4 42h56M6 24h18v11H6zM32 4v8M22 7l4 7M42 7l-4 7"/><circle cx="11" cy="38" r="3"/><circle cx="20" cy="38" r="3"/>${warm('<path d="M40 24h18v11H40z"/><circle cx="45" cy="38" r="3"/><circle cx="54" cy="38" r="3"/>')}`,
    ),
  },
  {
    id: 'luc-huong-tam',
    name: 'Lực hướng tâm',
    book: 'Bài 32',
    pages: 'tr. 123–126',
    hook: 'Tháo que nối ra, xe sẽ đi đường nào?',
    idea: 'Đẩy xe chạy quanh tâm quay, đo thời gian một vòng, rồi thử lại khi không còn que nối.',
    alt: 'Xe lăn nối với tâm quay bằng que gỗ, chạy trên vòng tròn bán kính 15 xentimét',
    icon: icon(
      `<ellipse cx="30" cy="24" rx="26" ry="17" stroke-dasharray="5 5"/><circle cx="28" cy="24" r="3" fill="currentColor"/><path d="M31 24h17"/>${warm('<path d="M49 16h11v16H49z"/>')}`,
    ),
  },
  {
    id: 'dinh-luat-hooke',
    name: 'Định luật Hooke',
    book: 'Bài 33',
    pages: 'tr. 128–130',
    hook: 'Mỗi đai ốc kéo sợi thun dài thêm bao nhiêu?',
    idea: 'Treo thêm từng cặp đai ốc, đọc kim chỉ trên thước dọc rồi vẽ đồ thị.',
    alt: 'Sợi thun treo sáu đai ốc ở điểm C, kim chỉ nằm cạnh thước dọc',
    icon: icon(
      `<path d="M12 4h40M50 10v34M50 10h-6M50 21h-6M50 32h-6M50 44h-6"/><circle cx="30" cy="36" r="4"/><circle cx="30" cy="44" r="3.4"/>${warm('<path d="M30 4c-6 9-6 18 0 27c6-9 6-18 0-27"/>')}`,
    ),
  },
];

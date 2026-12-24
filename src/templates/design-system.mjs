// themes.html: the design system extracted from the handbook and the box, for contributors.
import { doc, experiments, field } from './components.js';

const colors = [
  ['Navy bìa hộp', '#0b2c7d', 'Tiêu đề, nút chính, dải bìa'],
  ['Mực', '#14284b', 'Chữ thường, đường kĩ thuật'],
  ['Xanh nắp chai', '#1e5aa8', 'Liên kết, đường đo'],
  ['Cam số bước', '#e8751a', 'Vạch đầu mục, số bước'],
  ['Đỏ vạch đọc', '#c8380f', 'Vạch Xuất phát, chỗ cần chú ý'],
  ['Vàng nhãn', '#ffc845', 'Nút ủng hộ, nhãn trên nền navy'],
  ['Bìa carton', '#d8b283', 'Vật liệu hộp, không dùng làm nền chữ'],
  ['Xanh lưới', '#c3d2e6', 'Lưới 1 × 1 cm'],
  ['Nền trời', '#eaf2fb', 'Nền hình, đầu bảng'],
  ['Kem câu hỏi', '#fff6e5', 'Vấn đề, lưu ý'],
  ['Xanh lá lý thuyết', '#f1f7ec', 'Lý thuyết, trạng thái đúng'],
];
const library = [
  ['index.html', 'Bộ kit', 'Trang chủ', 'website'],
  ['story.html', 'Chạm vào khoa học', 'Vì sao có CoreLab', 'website'],
  ['fund.html', 'Quỹ bộ kit', 'Số liệu đối soát', 'website'],
  ['contact.html', 'Liên hệ', 'Biểu mẫu', 'website'],
  ['virtual-lab.html', 'Phòng thí nghiệm ảo', 'Mục lục sáu bài', 'lab'],
  ...experiments.map((e) => [`simulation.html?bai=${e.id}`, e.name, e.book, 'lab']),
  ['newton.html', 'Định luật II Newton', 'Bài mở rộng', 'lab'],
  ['experiment-standard.html', 'Quy chuẩn thí nghiệm', 'Soạn và duyệt bài', 'lab'],
  ['donate.html', 'Ủng hộ bộ kit', 'Bốn bước', 'website'],
  ['account.html?preview=1', 'Hồ sơ', 'Dữ liệu mẫu', 'account'],
  ['history.html?preview=1', 'Phiếu đã lưu', 'Dữ liệu mẫu', 'account'],
  ['transactions.html?preview=1', 'Khoản đóng góp', 'Dữ liệu mẫu', 'account'],
  ['login.html', 'Đăng nhập', '', 'account'],
  ['register.html', 'Đăng ký', '', 'account'],
  ['forgot-password.html', 'Quên mật khẩu', '', 'account'],
  ['reset-password.html', 'Đặt lại mật khẩu', '', 'account'],
];
export const designPages = {
  'themes.html': doc(
    'Hệ thống thiết kế',
    'themes.html',
    `<header class="plain-head"><h1>Hệ thống <br>thiết kế</h1><p class="lead">Màu, chữ và chi tiết của trang này lấy từ sổ tay thí nghiệm bản 3 và mô hình 3D hộp kit. Khi làm trang mới, bắt đầu từ đây.</p></header>
 <section class="ds" aria-labelledby="ds-color"><h2 id="ds-color">Màu</h2><div class="ds-colors">${colors.map(([name, hex, use]) => `<button type="button" data-copy="${hex}" aria-label="Sao chép mã màu ${hex}, ${name}"><i style="background:${hex}"></i><b>${name}</b><code>${hex}</code><span>${use}</span></button>`).join('')}</div></section>
 <section class="ds" aria-labelledby="ds-type"><h2 id="ds-type">Chữ</h2><div class="ds-type"><p class="ds-display">Ổn định, chuyển động, va chạm</p><p class="ds-display thin">Đo đến nửa milimét</p><p>Montserrat cho mọi thứ, như sổ tay. Tiêu đề lớn đậm 800, câu nhấn dùng nét mảnh 300 để đối lập. Chữ thường 17 px, dòng không quá 65 ký tự.</p><p class="ds-number">7,60 cm · 0,039 N · 1.250.000 ₫</p><p>Số đo dùng chữ số đều cột, dấu phẩy thập phân, đơn vị cách một khoảng trắng. Kí hiệu α, Δ, π lấy từ Manrope.</p></div></section>
 <section class="ds" aria-labelledby="ds-parts"><h2 id="ds-parts">Thành phần</h2><div class="ds-parts"><div class="actions"><button class="button" type="button" data-demo-toast>Nút chính</button><button class="button button-quiet" type="button" data-demo-toast>Nút phụ</button><button class="button button-warm" type="button" data-demo-toast>Nút ủng hộ</button><button class="button" type="button" disabled>Chưa dùng được</button></div>${field('ds-email', 'Email', 'email', 'autocomplete="off"')}<div class="control slide"><label for="ds-range"><span class="control-label">Thanh trượt là một cây thước</span></label><div class="ruler-input" style="--ticks:20"><input id="ds-range" type="range" min="0" max="10" step="0.5" value="4"></div></div><p class="lab-status" data-good="true">Trạng thái đúng: thước đã nằm ngang.</p><p class="lab-warning">Trạng thái cần sửa: phiếu chưa có số liệu.</p><div class="ds-icons">${experiments.map((e) => e.icon).join('')}</div></div></section>
 <section class="ds" aria-labelledby="screens"><h2 id="screens">Các trang</h2><div><div class="library-tools"><label class="field" for="library-search"><span>Tìm trang</span><input id="library-search" type="search"></label><div role="group" aria-label="Lọc trang">${[
   ['all', 'Tất cả'],
   ['website', 'Dự án'],
   ['lab', 'Thí nghiệm'],
   ['account', 'Tài khoản'],
 ]
   .map(([id, label]) => `<button type="button" data-filter="${id}" aria-pressed="${id === 'all'}">${label}</button>`)
   .join(
     '',
   )}</div></div><div class="page-library">${library.map(([url, name, detail, category]) => `<a href="./${url}" data-category="${category}"><b>${name}</b><small>${detail}</small></a>`).join('')}</div><p id="library-empty" class="empty-state" hidden>Không tìm thấy trang phù hợp.</p></div></section>`,
  ),
};

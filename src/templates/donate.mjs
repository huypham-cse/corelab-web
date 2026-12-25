import { doc, field } from './components.js';

const presets = [50000, 100000, 200000, 500000];
const vnd = (n) => new Intl.NumberFormat('vi-VN').format(n);
const page = `
<section class="give" id="live-donation" data-state="checking">
 <div class="give-text">
  <h1>Góp dụng cụ <br>cho lớp học.</h1>
  <p class="lead">Mỗi khoản ủng hộ giúp CoreLab làm thêm bộ kit Vật lí 10 cho học sinh chưa có đủ dụng cụ thực hành.</p>
  <ul class="ticks"><li>Chuyển khoản qua ứng dụng ngân hàng của bạn</li><li>Có mã riêng để theo dõi khoản góp</li><li>Chỉ cộng vào quỹ khi ngân hàng đã báo có</li></ul>
  <p><a class="text-link" href="./fund.html">Quỹ được ghi nhận thế nào</a></p>
 </div>
 <div class="give-sheet">
  <ol class="donate-progress" aria-label="Các bước đóng góp"><li aria-current="step">Số tiền</li><li>Thông tin</li><li>Chuyển khoản</li><li>Xác nhận</li></ol>
  <p id="live-donation-status" class="give-status" role="status">Đang kiểm tra kênh tiếp nhận…</p>
  <div class="give-closed">
   <h2 id="live-closed-title">Quỹ chưa mở nhận chuyển khoản</h2>
   <p id="live-closed-text">CoreLab đang hoàn tất tài khoản nhận và khâu đối soát. Trong lúc chờ, bạn có thể giúp bằng những cách này:</p>
   <ul class="dots"><li><a href="./virtual-lab.html">Làm thử một thí nghiệm</a> rồi gửi cho lớp của bạn</li><li><a href="./contact.html">Nhắn cho CoreLab</a> nếu bạn muốn góp dụng cụ hoặc hợp tác</li></ul>
   <p class="give-warning">Đừng chuyển tiền tới số tài khoản nhận qua tin nhắn. Mã chuyển khoản của CoreLab chỉ được tạo ngay trên trang này.</p>
  </div>
  <form id="live-donation-form" hidden>
   <fieldset data-donate-section="1"><legend>Bạn muốn góp bao nhiêu?</legend><div class="presets">${presets.map((n) => `<button type="button" data-preset="${n}" aria-pressed="false">${vnd(n)} ₫</button>`).join('')}</div><label class="field amount" for="live-donation-amount"><span>Hoặc nhập số khác</span><span class="amount-box"><input id="live-donation-amount" type="number" inputmode="numeric" min="1000" max="1000000000" step="1" required><i aria-hidden="true">₫</i></span></label><p class="amount-words" id="live-amount-text" aria-live="polite"></p><button type="button" id="live-donation-next" class="button">Tiếp tục</button></fieldset>
   <fieldset data-donate-section="2" hidden disabled><legend>Thông tin người đóng góp</legend><p class="fine">Số tiền: <strong id="live-step-amount"></strong></p>${field('live-donation-name', 'Họ và tên', 'text', 'autocomplete="name" minlength="2" maxlength="120" required')}${field('live-donation-email', 'Email', 'email', 'autocomplete="email" maxlength="254" required')}<label class="checkbox"><input type="checkbox" id="live-donation-anon"><span>Giữ kín tên người đóng góp</span></label><p class="fine">Tên và email chỉ dùng để đối soát, không hiển thị trên trang quỹ.</p><div class="actions"><button class="button" type="submit">Tạo mã chuyển khoản</button><button class="button button-quiet" type="button" id="live-donation-back">Quay lại</button></div></fieldset>
  </form>
  <section id="live-payment" hidden><h2 id="live-payment-heading">Quét mã để chuyển khoản</h2><div class="transfer"><div class="qr"><img id="live-payment-qr" width="260" height="260" alt="Mã VietQR cho khoản đóng góp này"></div><dl><div><dt>Số tiền</dt><dd id="live-pay-amount" class="big"></dd></div><div><dt>Nội dung chuyển khoản</dt><dd><code id="live-pay-code"></code><button class="button button-small button-quiet" type="button" id="live-payment-copy">Sao chép</button></dd></div><div><dt>Ngân hàng</dt><dd>VietinBank</dd></div><div><dt>Người nhận</dt><dd id="live-bank-name"></dd></div><div><dt>Số tài khoản</dt><dd id="live-bank-account"></dd></div></dl></div><p class="transfer-help">Giữ nguyên số tiền và nội dung. Đang dùng điện thoại? Chụp màn hình mã rồi mở bằng mục quét ảnh trong ứng dụng ngân hàng.</p><div class="actions"><button class="button" type="button" id="live-payment-check">Tôi đã chuyển khoản – kiểm tra</button><button class="button button-quiet" type="button" id="live-payment-new">Tạo khoản khác</button></div></section>
 </div>
</section>`;
export const donatePages = {};
// The step URLs predate the single checkout and stay available for old links.
for (const name of ['donate', 'donate-information', 'donate-payment', 'donate-confirm'])
  donatePages[name + '.html'] = doc('Ủng hộ bộ kit', 'fund.html', page);

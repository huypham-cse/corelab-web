import { doc, field, img } from './components.js';

const presets = [50000, 100000, 200000, 500000];
const vnd = (n) => new Intl.NumberFormat('vi-VN').format(n);
const page = `
<section class="give" id="live-donation" data-state="checking">
 <div class="give-text">
  <h1>Góp một hộp <br>thí nghiệm.</h1>
  <p class="lead">Khoản góp của bạn dùng để làm bộ kit Vật lí 10 cho lớp học.</p>
  <ul class="ticks"><li>Chuyển khoản qua ứng dụng ngân hàng của bạn</li><li>Mã QR điền sẵn số tiền và ghi chú của bạn</li><li>Chỉ cộng vào quỹ khi ngân hàng đã báo có</li></ul>
  <p><a class="text-link" href="./fund.html">Quỹ được ghi nhận thế nào</a></p>
  ${img('kit-hero', '')}
 </div>
 <div class="give-sheet">
  <ol class="donate-progress" aria-label="Các bước đóng góp"><li aria-current="step">Thông tin</li><li>Số tiền</li><li>Quét mã</li><li>Xác nhận</li></ol>
  <p id="live-donation-status" class="give-status" role="status">Đang kiểm tra kênh tiếp nhận…</p>
  <form id="live-donation-form" hidden>
   <fieldset data-donate-section="1"><legend>Thông tin của bạn</legend>${field('live-donation-name', 'Họ và tên', 'text', 'autocomplete="name" minlength="2" maxlength="120" required')}${field('live-donation-email', 'Email', 'email', 'autocomplete="email" maxlength="254" required')}<label class="checkbox"><input type="checkbox" id="live-donation-anon"><span>Ghi nhận ẩn danh</span></label><p class="fine">Họ tên viết không dấu sẽ nằm trong ghi chú chuyển khoản để xác nhận với ngân hàng. Tên và email không hiện trên trang quỹ.</p><button type="button" id="live-donation-next" class="button">Tiếp tục</button></fieldset>
   <fieldset data-donate-section="2" hidden disabled><legend>Bạn muốn góp bao nhiêu?</legend><div class="presets">${presets.map((n) => `<button type="button" data-preset="${n}" aria-pressed="false">${vnd(n)} ₫</button>`).join('')}</div><label class="field amount" for="live-donation-amount"><span>Hoặc nhập số khác</span><span class="amount-box"><input id="live-donation-amount" type="number" inputmode="numeric" min="1000" max="1000000000" step="1" required><i aria-hidden="true">₫</i></span></label><p class="amount-words" id="live-amount-text" aria-live="polite"></p>${field('live-donation-message', 'Lời nhắn (không bắt buộc)', 'text', 'maxlength="100" autocomplete="off"')}<p class="fine">Ghi chú chuyển khoản: <b id="live-note-preview"></b></p><div class="actions"><button class="button" type="submit">Tạo mã QR</button><button class="button button-quiet" type="button" id="live-donation-back">Quay lại</button></div></fieldset>
  </form>
  <section id="live-payment" hidden><h2 id="live-payment-heading">Quét mã để chuyển khoản</h2><div class="transfer"><div class="qr"><img id="live-payment-qr" width="260" height="260" alt=""><b class="qr-trial">Mã thử, chưa chuyển tiền được</b></div><dl><div><dt>Số tiền</dt><dd id="live-pay-amount" class="big"></dd></div><div><dt>Ghi chú chuyển khoản</dt><dd><code id="live-pay-code"></code><button class="button button-small button-quiet" type="button" id="live-payment-copy">Sao chép</button></dd></div><div class="to-bank"><dt>Người nhận</dt><dd id="live-bank-name"></dd></div><div class="to-bank"><dt>Số tài khoản</dt><dd id="live-bank-account"></dd></div></dl></div><p class="transfer-help">Giữ nguyên số tiền và ghi chú. Đang dùng điện thoại? Chụp màn hình mã rồi mở bằng mục quét ảnh trong ứng dụng ngân hàng.</p><p class="give-warning">Đừng chuyển tiền tới số tài khoản nhận qua tin nhắn. Mã chuyển khoản của CoreLab chỉ được tạo ngay trên trang này.</p><div class="actions"><a class="button" id="live-payment-fund" href="./fund.html">Xem quỹ CoreLab</a><button class="button" type="button" id="live-payment-check">Tôi đã chuyển, kiểm tra giúp</button><button class="button button-quiet" type="button" id="live-payment-new">Tạo khoản khác</button></div><p id="live-payment-result" role="status"></p></section>
 </div>
</section>`;
export const donatePages = {};
// The step URLs predate the single checkout and stay available for old links.
for (const name of ['donate', 'donate-information', 'donate-payment', 'donate-confirm'])
  donatePages[name + '.html'] = doc('Ủng hộ bộ kit', 'fund.html', page);

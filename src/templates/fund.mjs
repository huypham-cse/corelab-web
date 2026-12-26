import qrcode from 'qrcode-generator';
import { doc, img } from './components.js';

// The slip that goes through the four stages. It is a specimen and its code says so.
const sample = qrcode(0, 'L');
sample.addData('CORELAB - PHIEU MAU');
sample.make();
const cells = sample.getModuleCount();
let modules = '';
for (let r = 0; r < cells; r++)
  for (let c = 0; c < cells; c++) if (sample.isDark(r, c)) modules += `M${c} ${r}h1v1h-1z`;
const slip = `<div class="slip" data-at="4" aria-hidden="true"><h3>Phiếu góp <span>phiếu mẫu</span></h3>
   <div class="slip-top"><dl><div><dt>Số tiền</dt><dd class="sum">200.000 ₫</dd></div><div><dt>Ghi chú chuyển khoản</dt><dd>NGUYENVANAN<br>14300525122026</dd></div></dl><div class="slip-qr"><svg viewBox="0 0 ${cells} ${cells}" shape-rendering="crispEdges"><path fill="currentColor" d="${modules}"/></svg><i></i></div></div>
   <div class="slip-checks">${['Khớp ghi chú', 'Khớp số tiền', 'Đúng tài khoản nhận'].map((text, i) => `<p><svg viewBox="0 0 20 20" style="--i:${i}"><circle cx="10" cy="10" r="8.5"/><path d="M5.5 10.5l3 3l6-7"/></svg>${text}</p>`).join('')}</div><b class="slip-stamp">Đã vào quỹ</b></div>`;

export const fundPages = {};
fundPages['fund.html'] = doc(
  'Quỹ bộ kit',
  'fund.html',
  `<section class="fund-board" id="fund-board" data-fund aria-labelledby="fund-title">
  <div class="fund-main">
   <h1 id="fund-title">Quỹ bộ kit CoreLab</h1>
   <p class="money" data-fund-total style="--digits:15">Đang tải…</p>
   <p class="fund-note" data-fund-note role="status">Đang tải số liệu quỹ</p>
   <dl><div><dt>Lượt đóng góp</dt><dd data-fund-count>…</dd></div><div><dt>Cập nhật lúc</dt><dd data-fund-time>…</dd></div></dl>
  </div>
  <figure class="fund-hook"><div class="hook-art" data-fund-nuts role="img" aria-label="Sợi thun chưa treo đai ốc nào">${img('hook-drawn', '')}${img('hook-solid', '')}</div><figcaption data-fund-caption>Mỗi lượt đóng góp đã xác nhận với ngân hàng là một đai ốc treo lên sợi thun.</figcaption></figure>
  <div class="fund-tools"><a class="button button-warm" href="./donate.html">Ủng hộ bộ kit</a><button class="button button-line" type="button" data-fund-full>Trình chiếu toàn màn hình</button><p class="fund-address">Ủng hộ tại <b>huypham-cse.github.io/corelab-web</b></p></div>
 </section>
 <section class="fund-path" aria-labelledby="path-title">
  <div class="slip-side"><h2 id="path-title">Khoản góp của bạn được ghi nhận thế nào</h2>${slip}</div>
  <ol>
   <li data-done><b>Tạo mã</b><p>Bạn điền thông tin và số tiền. Mã QR mang sẵn số tiền và một ghi chú riêng, không trùng với ai.</p></li>
   <li data-done><b>Chuyển khoản</b><p>Bạn quét VietQR bằng ứng dụng ngân hàng. CoreLab không giữ thông tin thẻ hay mật khẩu của bạn.</p></li>
   <li data-done><b>Xác nhận với ngân hàng</b><p>CoreLab đối chiếu giao dịch với ngân hàng, tự động hoặc theo sao kê. Khoản góp chỉ được ghi nhận khi khớp cả ghi chú, số tiền và tài khoản nhận.</p></li>
   <li data-done><b>Vào tổng quỹ</b><p>Khoản đã khớp được cộng vào con số ở đầu trang. Mỗi giao dịch chỉ được tính một lần.</p></li>
  </ol>
 </section>
 <section class="fund-open" aria-labelledby="open-title">
  <h2 id="open-title">Cần biết thêm</h2>
  <div><h3>Bảng chi tiêu</h3><p>Khi quỹ có khoản chi đầu tiên, chúng mình sẽ công bố ở đây.</p></div>
  <div><h3>Danh sách người góp</h3><p>Tên người góp không được công khai trên trang. Nếu đăng nhập trước khi góp, bạn xem lại được khoản của mình trong <a href="./transactions.html">tài khoản</a>.</p></div>
  <div><h3>Khoản chuyển sai ghi chú</h3><p>Nếu chuyển sai số tiền hoặc sửa ghi chú, khoản đó không tự vào tổng quỹ. Hãy <a href="./contact.html">nhắn CoreLab</a> để được kiểm tra.</p></div>
 </section>`,
);

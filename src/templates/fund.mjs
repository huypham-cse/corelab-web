import { doc } from './components.js';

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
  <figure class="fund-hook"><div data-fund-nuts></div><figcaption data-fund-caption>Mỗi lượt đóng góp đã đối soát là một đai ốc treo lên sợi thun.</figcaption></figure>
  <div class="fund-tools"><a class="button button-warm" href="./donate.html">Ủng hộ bộ kit</a><button class="button button-line" type="button" data-fund-full>Trình chiếu toàn màn hình</button><p class="fund-address">Ủng hộ tại <b>huypham-cse.github.io/corelab-web</b></p></div>
 </section>
 <section class="fund-path" aria-labelledby="path-title">
  <h2 id="path-title">Một khoản góp đi qua bốn chặng</h2>
  <ol>
   <li><b>Tạo mã</b><p>Bạn chọn số tiền. Hệ thống tạo một mã chuyển khoản riêng, không trùng với ai.</p></li>
   <li><b>Chuyển khoản</b><p>Bạn quét VietQR bằng ứng dụng ngân hàng. CoreLab không giữ thông tin thẻ hay mật khẩu của bạn.</p></li>
   <li><b>Đối soát</b><p>Dịch vụ Casso báo giao dịch từ ngân hàng. Khoản góp chỉ được xác nhận khi khớp cả mã, số tiền và tài khoản nhận.</p></li>
   <li><b>Vào tổng quỹ</b><p>Khoản đã khớp được cộng vào con số ở đầu trang. Mỗi giao dịch chỉ được tính một lần.</p></li>
  </ol>
 </section>
 <section class="fund-open" aria-labelledby="open-title">
  <h2 id="open-title">Những gì trang này chưa có</h2>
  <div><h3>Bảng chi tiêu</h3><p>Hiện chưa có số liệu chi tiêu để hiển thị.</p></div>
  <div><h3>Danh sách người góp</h3><p>Tên người góp không được công khai trên trang. Nếu đăng nhập trước khi góp, bạn xem lại được khoản của mình trong <a href="./transactions.html">tài khoản</a>.</p></div>
  <div><h3>Khoản chuyển thiếu mã</h3><p>Nếu chuyển sai số tiền hoặc thiếu mã, khoản đó không tự vào tổng quỹ. Hãy <a href="./contact.html">nhắn CoreLab</a> để được kiểm tra.</p></div>
 </section>`,
);

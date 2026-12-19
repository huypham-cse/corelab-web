# CoreLab

Website HTML + Tailwind CSS, dựng từ 14 frame của [Figma OPC](https://www.figma.com/design/mdr5IdBAP7zkgmrQjwchV5/OPC?node-id=0-1). JavaScript thuần xử lý tương tác; Vite đóng gói; Supabase Auth quản lý tài khoản. Không dùng React.

## Chạy dự án

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Điền Project URL và **publishable key** vào `.env.local`. Không dùng `service_role` hay secret key ở phía trình duyệt. Mở địa chỉ Vite hiển thị, thường là `http://localhost:5173`.

```sh
npm test
npm run build
npm run preview
```

`dist/` là website tĩnh hoàn chỉnh có thể triển khai trên Netlify, Vercel, Cloudflare Pages hoặc static hosting. Base path tương đối hỗ trợ thư mục con.

## Các trang

| Trang                               | File                                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------- |
| Trang chủ                           | `index.html`                                                                           |
| Virtual Lab, nhập đề bài            | `virtual-lab.html`                                                                     |
| Mô phỏng, bảng thông số, giải thích | `simulation.html`                                                                      |
| Quỹ CoreLab                         | `fund.html`                                                                            |
| Liên hệ                             | `contact.html`                                                                         |
| Hồ sơ, giao dịch, lịch sử           | `account.html`, `transactions.html`, `history.html`                                    |
| Bốn bước đóng góp                   | `donate.html`, `donate-information.html`, `donate-payment.html`, `donate-confirm.html` |
| Thư viện theme                      | `themes.html`                                                                          |
| Đăng ký / đăng nhập                 | `register.html`, `login.html`                                                          |
| Khôi phục / đặt lại mật khẩu        | `forgot-password.html`, `reset-password.html`                                          |
| Xác nhận email                      | `auth-callback.html`                                                                   |

Trang tài khoản thật yêu cầu phiên Supabase hợp lệ. Thêm `?preview=1` để xem **dữ liệu mẫu Figma**, không truy vấn tài khoản khác. Thư viện theme có liên kết tới mọi màn hình và ba theme, mặc định là CoreLab Original.

## Cấu hình Supabase

1. Tạo project, bật đăng ký email/password và xác nhận email trong Authentication.
2. Chạy `supabase/migrations/202612190001_corelab.sql` bằng migration/SQL editor.
3. Đặt Site URL là URL website thực tế. Trong **Authentication → URL Configuration → Redirect URLs**, thêm URL đầy đủ của `auth-callback.html` và `reset-password.html` cho môi trường local và production.
4. Điền `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` và `VITE_SITE_URL` trong môi trường build. `VITE_SITE_URL` là thư mục gốc chứa các trang HTML, không phải một trang riêng lẻ.
5. Dùng SMTP riêng khi đưa vào vận hành. Chỉ thêm các tên miền bạn kiểm soát vào danh sách redirect.

Tài khoản tạo bằng Supabase Auth, hồ sơ tạo tự động bằng trigger. RLS giới hạn hồ sơ, lịch sử và tin nhắn liên hệ theo `auth.uid()`. Không lưu mật khẩu trong bảng ứng dụng. Không có tài khoản mẫu hoặc cơ chế đăng nhập giả.

## Thiết kế và cách sửa

`design/figma/` giữ 14 SVG nguồn xuất từ Figma. `design/manifest.json` ghi kích thước frame, tọa độ, font, màu và ảnh. 17 ảnh/icon gốc nằm tại `public/assets/`; font Montserrat và Be Vietnam Pro được đóng gói local. Giao diện desktop tham chiếu chiều rộng 1440px; màn hình nhỏ dùng bố cục responsive.

Các file HTML chứa sẵn nội dung, không đợi JavaScript dựng giao diện. Thành phần dùng chung ở `src/components.js`, nội dung trang ở `scripts/generate-pages.mjs`, CSS Tailwind và các quy tắc khớp Figma ở `src/styles.css`.

```sh
node scripts/generate-pages.mjs
npm run design:extract
```

Sau khi sửa template, chạy lệnh sinh HTML trước khi build. Muốn đối chiếu bản gốc, mở SVG tương ứng bằng Figma hoặc trình xem SVG.

## Phạm vi tính năng

- Auth: đăng ký, xác nhận email theo cấu hình project, đăng nhập, đăng xuất, khôi phục và đổi mật khẩu; trạng thái chờ và lỗi tiếng Việt.
- Hồ sơ và lịch sử: dữ liệu của người đang đăng nhập. Tin nhắn liên hệ cần đăng nhập rồi được lưu trong Supabase.
- Theme: áp dụng màu, lưu lựa chọn trên thiết bị, sao chép mã màu, lọc và tìm trang.
- Virtual Lab: mô phỏng lý tưởng con lắc và ném xiên bằng Canvas; lưu đề bài và lịch sử. Chưa kết nối mô hình AI giải bài. Bốn thanh thông số dự phòng trong Figma được vô hiệu hóa khi chạy mô phỏng.
- **Gây quỹ:** bảng sao kê là dữ liệu mẫu từ Figma. Bốn bước đóng góp là giao diện có kiểm tra thông tin, chưa có cổng thanh toán, QR thật hoặc xác minh giao dịch. Không báo giao dịch thành công.
- Thông tin điện thoại/email liên hệ giữ nguyên placeholder của Figma, cần thay bằng thông tin thật trước khi công bố.

## Kiểm tra

`npm test` kiểm tra xác thực đầu vào, xử lý lỗi Supabase, callback và redirect, trạng thái chưa cấu hình, số tiền, công thức mô phỏng và liên kết/tài nguyên của toàn bộ HTML. Kiểm tra trên Supabase thật cần project hoạt động, cấu hình redirect và email kiểm thử. Không đưa `.env.local` hoặc thông tin đăng nhập vào Git.

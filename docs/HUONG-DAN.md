# Hướng dẫn CoreLab từ cài đặt đến triển khai

## 1. Chuẩn bị và chạy lần đầu

Cài Node.js 24 LTS và Git, sau đó:

```sh
git clone https://github.com/huypham-cse/corelab-web.git
cd corelab-web
npm ci
npm run dev
```

Repo private nên GitHub có thể yêu cầu đăng nhập. Mở URL terminal hiển thị, mặc định `http://127.0.0.1:5173`. Giữ terminal đang chạy; Ctrl+C để dừng. Dùng Vite, không dùng Live Server hoặc mở HTML bằng `file://`, vì Tailwind/font/SDK cần được xử lý.

## 2. Thư viện giao diện ở đâu?

Mở `http://127.0.0.1:5173/themes.html`, hoặc bấm **Thư viện UI** trên menu. Có ba theme, mã màu có thể sao chép, typography, mẫu nút/form/card và danh sách các trang có bộ lọc/tìm kiếm. Chọn **CoreLab Original** để quay về màu gốc. Lựa chọn được lưu trên thiết bị.

File HTML: `web/themes.html`. Nội dung nguồn: `src/templates/pages.mjs`. Giao diện thư viện và website dùng chung token màu.

## 3. Cấu hình môi trường

| File               | Vai trò                           | Trong Git |
| ------------------ | --------------------------------- | --------- |
| `.env`             | URL và publishable key dùng chung | Có        |
| `.env.development` | Override khi dev                  | Có        |
| `.env.production`  | Override khi build production     | Có        |
| `.env.example`     | Mẫu tham khảo                     | Có        |
| `.env.local`       | Override riêng trên máy           | Không     |

Vite đọc env từ **gốc repo** qua `envDir`, dù HTML nằm trong `web/`. Biến theo mode được ưu tiên hơn `.env`; biến có sẵn trong terminal/hosting có ưu tiên cao nhất. Đổi env thì khởi động lại dev server hoặc build lại.

```dotenv
VITE_SUPABASE_URL=https://PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_SITE_URL=
```

Để Site URL trống để callback lấy địa chỉ đang mở. Nếu triển khai trong thư mục con, có thể đặt `https://your-domain.com/corelab/`.

Biến `VITE_` được đưa vào JavaScript trình duyệt lúc build. Các file đang commit chỉ có **cấu hình public**, quyền dữ liệu vẫn do RLS quyết định. Secret key, service_role, mật khẩu database và SMTP thuộc phía server, không đặt vào env frontend. Cấu hình dự phòng public ở `src/lib/project-config.js`; `.env` được ưu tiên.

## 4. Đăng ký, đăng nhập và Supabase

Project hiện tại: [corelab-web / huy / Singapore](https://supabase.com/dashboard/project/tmpxlcfgoxirvrjwakxh).

1. Mở `register.html`, nhập họ tên, username, email thật và mật khẩu.
2. Mở liên kết xác nhận email bằng cùng trình duyệt đã đăng ký để hoàn tất PKCE.
3. Đăng nhập tại `login.html`, rồi mở `account.html`.
4. Nhập đề bài trong Virtual Lab; mở Lịch sử để xem dữ liệu tài khoản.
5. Dùng Quên mật khẩu để nhận liên kết và đặt mật khẩu mới.

Site URL hiện tại là `http://127.0.0.1:5173`. Dashboard đã có bốn callback:

```text
http://127.0.0.1:5173/auth-callback.html
http://127.0.0.1:5173/reset-password.html
http://localhost:5173/auth-callback.html
http://localhost:5173/reset-password.html
```

Đổi cổng/tên miền thì thêm hai callback tương ứng trong **Authentication → URL Configuration**. Với project Supabase mới: bật Email/Password, áp dụng các migration theo thứ tự trong `supabase/migrations/`, cấu hình callback rồi cập nhật env. Project hiện tại đã chạy migration, không chạy lại cùng SQL.

Các bảng `profiles`, `lab_sessions`, `contact_messages` đều có RLS theo `auth.uid()`. Trigger tự tạo hồ sơ. Họ tên trong metadata chỉ dùng hiển thị, không dùng cấp quyền. Chạy `npm run test:live` để kiểm tra kết nối và chặn anonymous; lệnh này không tạo tài khoản hoặc gửi email.

## 5. Sửa code đúng chỗ

| Muốn sửa                                     | File                             |
| -------------------------------------------- | -------------------------------- |
| Nội dung, section, thư viện trang            | `src/templates/pages.mjs`        |
| Menu, footer, field, bảng dùng chung         | `src/templates/components.js`    |
| Tailwind, màu, bố cục gốc                    | `src/styles/main.css`            |
| Cỡ chữ, full width, hover                    | `src/styles/refinements.css`     |
| Điện thoại/tablet, breakpoint, thao tác chạm | `src/styles/responsive.css`      |
| Form, menu, theme, tải dữ liệu               | `src/main.js`                    |
| Hiệu ứng cuộn                                | `src/features/motion.js`         |
| Mô phỏng Vật lý                              | `src/features/physics.js`        |
| Dữ liệu đóng góp                             | `src/features/live-donations.js` |
| Validate và API Auth                         | `src/lib/auth-core.js`           |
| Kết nối Supabase                             | `src/lib/supabase.js`            |
| Ảnh/icon                                     | `public/assets/`                 |

`web/*.html` chứa sẵn nội dung để dễ đọc và được commit, nhưng là bản sinh. Sau khi sửa template chạy `npm run generate`. Không chỉ sửa `web/` vì build sẽ ghi đè. CSS/JS cập nhật nóng qua Vite. Thêm trang vào đối tượng `pages` trong template; Vite tự nhận toàn bộ HTML khi build. Thêm liên kết vào thư viện nếu cần.

Giữ màu và các khối thiết kế gốc. Nền và hero phủ chiều ngang, phần chữ/form có khoảng đệm dễ đọc. Hiệu ứng dùng transform/opacity ngắn, hover chỉ áp dụng cho chuột, tắt khi người dùng bật Reduce motion.

## 6. Kiểm tra và đẩy thay đổi

```sh
npm run generate
npm test
npm run test:live
npm run build
npm run preview
```

Kiểm tra desktop lớn, tablet, mobile: không cuộn ngang toàn trang; bảng dài cuộn bên trong; menu mở/đóng được; Tab bàn phím nhìn rõ focus; theme đổi được; form có lỗi dễ hiểu. Tests không thay thế kiểm thử email thật. Nếu đổi SQL/Auth, kiểm tra người dùng A không thể đọc/ghi dữ liệu B.

```sh
git status
git add .
git commit -m "Describe your change"
git push
```

## 7. Triển khai

Build command: `npm ci && npm run build`. Output/publish directory: **`dist`**. Root directory trên hosting là **gốc repo**, không phải `web/`. Website nhiều trang HTML nên không cần rewrite mọi URL về index.

Có thể nối repo với Netlify, Vercel hoặc Cloudflare Pages và nhập cấu hình trên. Static hosting khác: tải toàn bộ nội dung `dist/`, giữ nguyên thư mục `assets/` và các HTML.

Sau khi có tên miền:

1. Đặt `VITE_SITE_URL` bằng URL thật nếu cần, rồi build lại.
2. Đặt Site URL trong Supabase bằng URL thật.
3. Thêm `https://your-domain.com/auth-callback.html` và `https://your-domain.com/reset-password.html` vào Redirect URLs (thêm thư mục con nếu có).
4. Kiểm tra đăng ký, email, đăng nhập, đăng xuất và khôi phục trên tên miền.
5. Thay thông tin liên hệ/dữ liệu quỹ bằng nội dung vận hành; kết nối thanh toán trước khi nhận tiền.

## 8. Lỗi thường gặp

| Hiện tượng                     | Xử lý                                                                  |
| ------------------------------ | ---------------------------------------------------------------------- |
| Mất CSS, ảnh quá lớn           | Dùng Vite; khởi động lại sau khi đổi cấu trúc; không mở file trực tiếp |
| Template chưa cập nhật         | `npm run generate` rồi tải lại                                         |
| Cổng 5173 bận                  | Ctrl+C terminal dev cũ; nếu đổi cổng, cập nhật callback                |
| Không nhận email               | Kiểm tra Spam, email, hạn mức gửi và cấu hình SMTP trong Supabase      |
| Link hết hạn hoặc thiếu phiên  | Gửi link mới, mở cùng trình duyệt dùng đăng ký                         |
| Account chuyển về login        | Chưa đăng nhập hoặc phiên hết hạn; đây là bảo vệ dữ liệu               |
| Build vẫn dùng env cũ          | Build lại vì env được nhúng lúc build                                  |
| GitHub Actions không khởi chạy | Xem Actions và quyền/hạn mức GitHub; vẫn chạy kiểm tra local được      |

## 9. Phạm vi hiện tại

Auth đã nối project thật và callback đã cấu hình; email với hộp thư thật chưa kiểm thử trọn vẹn. Quỹ cần được cấu hình bằng [hướng dẫn Casso và Google Sheets](DONATIONS.md) trước khi nhận chuyển khoản. Bài Newton dùng mô hình lý tưởng, có gợi ý theo số liệu và hỗ trợ bật trợ lý AI qua Edge Function. Thêm bài mới theo [quy chuẩn thí nghiệm](EXPERIMENT-TEMPLATE.md).

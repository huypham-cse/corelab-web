# CoreLab

[Mở website CoreLab](https://huypham-cse.github.io/corelab-web/)

Website HTML + Tailwind CSS cho dự án phòng thí nghiệm Vật lý. Giữ phong cách navy–trắng, ảnh và font gốc của [thiết kế OPC](https://www.figma.com/design/mdr5IdBAP7zkgmrQjwchV5/OPC?node-id=0-1), thêm responsive, chuyển động nhẹ và Supabase Auth.

## Chạy ngay

Yêu cầu Node.js 24 và npm. Mở terminal tại gốc repo:

```sh
npm ci
npm run dev
```

Mở [Trang chủ](http://127.0.0.1:5173/) hoặc [Thư viện giao diện](http://127.0.0.1:5173/themes.html). File `.env` đã chứa cấu hình public để kết nối project Supabase `corelab-web`, organization `huy`, Singapore. Không cần tự tạo file cấu hình để chạy lần đầu.

**Hướng dẫn từ đầu đến cuối:** [docs/HUONG-DAN.md](docs/HUONG-DAN.md).

**Responsive và thiết bị:** [docs/RESPONSIVE.md](docs/RESPONSIVE.md).

## Cấu trúc repo

```text
corelab-web/
├── web/                    20 trang HTML được sinh, có thể đọc trực tiếp
├── src/
│   ├── main.js             Điểm vào: form, menu, theme, dữ liệu tài khoản
│   ├── templates/          Nội dung trang và thành phần HTML dùng chung
│   ├── styles/
│   │   ├── main.css        Tailwind, token và bố cục ban đầu
│   │   ├── refinements.css Full width, chữ, hiệu ứng
│   │   └── responsive.css  Điện thoại, tablet, hướng ngang và thao tác chạm
│   ├── lib/                Supabase client, cấu hình public, xử lý Auth
│   └── features/           Chuyển động, mô phỏng Vật lý, dữ liệu đóng góp
├── public/assets/          Ảnh/icon từ Figma và minh họa 3D của CoreLab
├── scripts/                Sinh HTML, tách ảnh, kiểm tra Auth thật
├── supabase/migrations/    SQL tạo bảng, trigger và RLS
├── tests/                  Kiểm tra Auth, liên kết và công thức
├── design/                 SVG Figma và bảng đối chiếu thiết kế
├── docs/                   Hướng dẫn sử dụng, phát triển, triển khai
├── .env                    URL + publishable key của frontend
├── .env.development        Override cho môi trường dev
└── .env.production         Override cho môi trường production
```

Sửa nội dung ở `src/templates/`, **không sửa lâu dài trong `web/`** vì HTML sẽ được sinh lại. `dev` và `build` tự sinh HTML trước khi chạy. Nếu chỉnh template khi dev đang chạy, dùng `npm run generate` rồi tải lại trang. CSS và JavaScript cập nhật nóng qua Vite.

## Các trang

URL giữ nguyên; các file HTML nằm trong `web/`.

| Nhóm                 | URL                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| Website              | `/index.html`, `/fund.html`, `/contact.html`                                                            |
| Thư viện UI và theme | **`/themes.html`** — truy cập từ menu **Thư viện UI**                                                   |
| Thực nghiệm          | `/virtual-lab.html`, `/simulation.html`, `/newton.html`, `/experiment-standard.html`                    |
| Tài khoản            | `/account.html`, `/transactions.html`, `/history.html`                                                  |
| Đóng góp             | `/donate.html`, `/donate-information.html`, `/donate-payment.html`, `/donate-confirm.html`              |
| Xác thực             | `/register.html`, `/login.html`, `/forgot-password.html`, `/reset-password.html`, `/auth-callback.html` |

Trang tài khoản yêu cầu đăng nhập. Thư viện UI có liên kết `?preview=1` để xem bố cục với dữ liệu mẫu mà không truy vấn tài khoản khác.

## Lệnh thường dùng

| Lệnh                     | Mục đích                                |
| ------------------------ | --------------------------------------- |
| `npm run dev`            | Chạy local, tự cập nhật CSS/JS          |
| `npm run generate`       | Sinh lại HTML trong `web/`              |
| `npm test`               | Kiểm tra logic và liên kết              |
| `npm run test:live`      | Kiểm tra Auth/RLS thật, không gửi email |
| `npm run build`          | Xuất website tĩnh vào `dist/`           |
| `npm run preview`        | Xem bản production vừa build            |
| `npm run format`         | Định dạng mã nguồn                      |
| `npm run design:extract` | Tách lại ảnh từ SVG Figma               |

## Trạng thái tính năng

- Đã nối Supabase Auth: đăng ký email/mật khẩu, xác nhận email, đăng nhập/đăng xuất, khôi phục và đổi mật khẩu. Callback local đã cấu hình.
- Hồ sơ tự tạo qua trigger; RLS giới hạn dữ liệu theo tài khoản. Đã kiểm tra chặn truy cập chéo; luồng email với hộp thư thật chưa được kiểm thử trọn vẹn.
- Thư viện UI: ba theme, bảng màu, typography, thành phần, tìm kiếm và lọc trang. Mặc định dùng theme nguyên bản.
- Virtual Lab có con lắc, ném xiên và bài Newton tương tác. Bài Newton có phản hồi theo số liệu, xuất CSV và tùy chọn trợ lý AI qua Supabase.
- Quỹ đọc tổng các khoản đã xác nhận trên Supabase. Làm theo hướng dẫn vận hành để cấu hình tài khoản nhận, webhook Casso và Google Sheets.

Các file `.env` được commit chỉ chứa **URL và publishable key được phép dùng trên trình duyệt**. Override cá nhân trong `.env.local` vẫn bị Git bỏ qua. Xem hướng dẫn trước khi đổi project hoặc triển khai tên miền mới.

## Gây quỹ và phát triển thí nghiệm

- [Vận hành quỹ, VietQR, Casso và Google Sheets](docs/DONATIONS.md)
- [Quy chuẩn, mẫu và checklist duyệt thí nghiệm](docs/EXPERIMENT-TEMPLATE.md)

Để bật trợ lý Newton, cấu hình `OPENAI_API_KEY`, `OPENAI_MODEL` và `CORELAB_SITE_ORIGINS` trong Edge Function Secrets, triển khai hàm `newton-coach`, rồi build frontend với `VITE_NEWTON_AI=true`. Thiết lập hiện giới hạn mỗi tài khoản 15 lượt mỗi ngày và toàn dự án 250 lượt mỗi ngày. Trợ lý nhận tối đa hai lượt đo và trả gợi ý bằng tiếng Việt. Khóa OpenAI chỉ có ở server.

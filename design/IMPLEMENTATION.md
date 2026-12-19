# Đối chiếu Figma → HTML

File gốc: OPC / Page 1, xuất ngày 2026-12-19. Bản SVG giữ text và tên layer; manifest chứa tọa độ, màu, font và ảnh gốc đã tách.

| Frame Figma      | Kích thước  | Trang / thành phần                             |
| ---------------- | ----------- | ---------------------------------------------- |
| TRANG CHỦ        | 1440 × 2885 | `index.html`                                   |
| LIÊN HỆ          | 1440 × 1900 | `contact.html`                                 |
| QUỸ CORELAB      | 1440 × 2025 | `fund.html`                                    |
| CORELAB - 1      | 1440 × 1024 | `virtual-lab.html`                             |
| CORELAB - 2      | 1440 × 1500 | `simulation.html`                              |
| TÀI KHOẢN - 1    | 1440 × 1024 | `account.html?preview=1`                       |
| TÀI KHOẢN - 2    | 1440 × 1024 | `transactions.html?preview=1`                  |
| TÀI KHOẢN - 3    | 1440 × 1024 | `history.html?preview=1`                       |
| THAM GIA QUỸ - 1 | 1440 × 1024 | `donate.html`                                  |
| THAM GIA QUỸ - 2 | 1440 × 1300 | `donate-information.html`                      |
| THAM GIA QUỸ - 3 | 1440 × 1024 | `donate-payment.html`                          |
| THAM GIA QUỸ - 4 | 1440 × 1024 | `donate-confirm.html`                          |
| THANH ĐIỀU HƯỚNG | 1448 × 72   | `nav()` trong `src/templates/components.js`    |
| CHÂN TRANG       | 1440 × 320  | `footer()` trong `src/templates/components.js` |

Trang bổ sung: thư viện theme, đăng ký, đăng nhập, quên mật khẩu, đặt lại mật khẩu, callback email.

Các bổ sung cần thiết để tương tác: nút tiếp tục/quay lại trong luồng đóng góp, trạng thái form và lỗi, đăng xuất, liên kết thư viện theme. Dữ liệu cá nhân mẫu chỉ hiển thị trong chế độ preview có nhãn; trang tài khoản thật dùng Supabase. Các màn hình mobile được thiết kế responsive vì file Figma chỉ có khung desktop.

Ảnh bộ kit dùng cùng phép cắt như pattern SVG gốc (object-position 8.1%). Bảng màu gốc #0B1F5C, #2563EB, #DCE6F8, #F1F6FF, #334066. Font được đóng gói với ứng dụng để không phụ thuộc CDN.

Đã kiểm tra trực quan trên trình duyệt: trang chủ, tài khoản mẫu, thư viện theme, luồng đóng góp và mô phỏng. Đã kiểm tra tràn ngang/ảnh hỏng ở độ rộng 390px; khung desktop đối chiếu ở 1440px. Chưa có phép đo sai khác ảnh từng pixel tự động; không xem kiểm tra bố cục là chứng nhận khớp từng pixel.

Refinement: website hiện phủ full width, giảm typography và bổ sung chuyển động nhẹ; HTML sinh nằm trong `web/`, CSS tinh chỉnh tại `src/styles/refinements.css`. Giữ màu, ảnh và cấu trúc section ban đầu.

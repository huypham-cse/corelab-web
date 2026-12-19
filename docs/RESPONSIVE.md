# Responsive và kiểm tra thiết bị

CSS theo thiết bị nằm trong `src/styles/responsive.css`, được nạp sau CSS gốc và các tinh chỉnh giao diện. Giữ nền navy–trắng, ảnh và thứ tự section trên desktop.

## Các nhóm màn hình

| Độ rộng    | Cách bố trí                                                                                              |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| 320–599px  | Một cột; hồ sơ xếp nhãn trên giá trị; form đóng góp không có ô trống; nút số tiền chia ba cột            |
| 600–767px  | Thư viện hai cột; thẻ thống kê ba cột; form thông tin hai cột khi đủ chỗ                                 |
| 768–1100px | Menu thu gọn; Virtual Lab có bảng thông số bên trái, mô phỏng bên phải; phần giải thích toàn chiều ngang |
| Từ 1101px  | Menu và bố cục desktop ban đầu, nền full width                                                           |

Màn hình ngang thấp (tối đa 1100px rộng, 500px cao) bỏ ảnh trang xác thực và cho header cuộn theo trang để dành chỗ cho form. Menu mở giới hạn chiều cao theo `dvh` và cuộn bên trong nếu cần.

## Tương tác

- Các nút chính trên điện thoại/tablet có chiều cao ít nhất 44px.
- Input/select/textarea trên màn hình nhỏ dùng font 16px để tránh Safari iOS tự phóng lớn khi focus.
- Menu đóng khi chọn trang, chạm ra ngoài, bấm Escape hoặc đổi qua breakpoint desktop. Escape trả focus về nút menu.
- Bảng dữ liệu dài cuộn bên trong, không kéo ngang cả trang. Email/tên dài được xuống dòng.
- Thiết bị con trỏ chạm có vùng kéo slider lớn hơn. Footer chừa vùng safe area phía dưới.
- Reduce motion tiếp tục được tôn trọng từ CSS tinh chỉnh.

## Đã kiểm tra

18 trang ở các độ rộng **320, 430, 600, 820, 1024, 1366, 1920 và 2560px** qua viewport trình duyệt: 144 lượt kiểm tra, không thấy tràn ngang toàn trang hoặc ảnh tải lỗi. Đã xem trực quan form điện thoại nhỏ, Virtual Lab tablet và trang xác thực ngang; kiểm tra menu bằng chuột và bàn phím.

Đây là kiểm tra viewport trên Chromium, không thay thế việc chạy trực tiếp trên iPhone/iPad, Safari, Firefox hoặc Android thật. Khi thay CSS, kiểm tra thêm bàn phím ảo, zoom và cỡ chữ hệ thống trên thiết bị mục tiêu.

## Rà soát khi thay đổi

1. Chạy `npm run dev` và mở các trang chính ở các độ rộng bên trên.
2. Đổi hướng ngang/dọc; mở menu rồi đổi kích thước để kiểm tra trạng thái đóng.
3. Thử form đăng ký/đóng góp: focus, lỗi, bàn phím và nút tiếp tục.
4. Với tên/email dài, kiểm tra xuống dòng và bảng chỉ cuộn bên trong.
5. Chạy `npm test` và `npm run build`, sau đó kiểm tra lại bản `npm run preview`.

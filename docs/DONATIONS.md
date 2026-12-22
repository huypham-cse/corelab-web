# Vận hành quỹ CoreLab

Luồng người ủng hộ gồm chọn số tiền, nhập thông tin liên hệ, chuyển khoản bằng VietQR và xem trạng thái đối soát. Supabase xác nhận khi Casso gửi một giao dịch đến đúng tài khoản, có mã phiếu và số tiền khớp. Web không tự báo thành công khi người dùng bấm kiểm tra.

## Thiết lập từ đầu

1. Trên Supabase, áp dụng các migration trong `supabase/migrations` và triển khai các hàm Edge theo cấu hình `supabase/config.toml`.
2. Trong Casso Flow, kết nối tài khoản nhận tiền chính thức của nhóm. Bật Webhook V2 đến `https://<project-ref>.supabase.co/functions/v1/casso-webhook`. Chọn loại sự kiện giao dịch vào, lưu Key bảo mật của tích hợp vào `CASSO_WEBHOOK_KEY`. Đặt `CORELAB_CASSO_BANK_ABBREVIATION` theo trường `bankAbbreviation` Casso gửi cho tài khoản đã chọn. Chỉ kết nối tài khoản đã được chủ tài khoản ủy quyền.
3. Nhập các biến trong `supabase/.env.example` vào phần Edge Function Secrets. `CORELAB_SITE_ORIGINS` là danh sách origin cách nhau bằng dấu phẩy, không có dấu gạch chéo ở cuối. Để `CORELAB_DONATIONS_ENABLED=false` cho đến khi xong bước đối soát.
4. Tạo Google Sheet riêng cho người phụ trách quỹ. Kết nối Google Sheets trong Casso, chọn chính tài khoản đã cấu hình cho webhook và đưa giao dịch vào tab sao kê. Kiểm tra múi giờ, mã giao dịch, ngày, số tiền và diễn giải. Chỉ chia sẻ tab/báo cáo tổng hợp với công chúng, vì nội dung chuyển khoản có thể chứa dữ liệu cá nhân.
5. Trong môi trường thử, xác nhận webhook Casso báo nhận chữ ký `X-Casso-Signature` hợp lệ, tài khoản, mã phiếu và số tiền theo hướng dẫn mô phỏng của Casso. Thử gửi sự kiện lặp lại và kiểm tra tổng tiền chỉ tăng một lần. Chỉ bật nhận tiền sau khi đối chiếu tên chủ tài khoản, QR và dữ liệu sao kê.

## Đối soát hằng ngày

Google Sheets là sổ sao kê cho nhóm. Supabase là nguồn dữ liệu hiển thị trạng thái phiếu. Đối chiếu theo mã giao dịch Casso, mã phiếu CoreLab và số tiền. Giao dịch sai số tiền, sai nội dung hoặc không có phiếu cần được xử lý riêng bởi người phụ trách quỹ. Trang công khai chỉ hiển thị tổng tiền và số khoản đã xác minh. Người dùng đăng nhập khi tạo phiếu có thể xem lịch sử của mình trong mục Tài khoản.

- [Thiết lập webhook thủ công của Casso](https://flow.casso.vn/docs/v3/webhook/thiet-lap-webhook-thu-cong/)
- [Mô phỏng giao dịch đến trong Casso](https://flow.casso.vn/docs/v3/webhook/gia-lap-giao-dich-den/)
- [Hướng dẫn đồng bộ Google Sheets của Casso](https://casso.vn/huong-dan-tich-hop-google-sheet-vao-casso/)

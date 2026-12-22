# Phiếu duyệt thí nghiệm CoreLab

Sao chép phiếu cho mỗi bài. Mục không áp dụng cần có lý do và người duyệt. Trang trên website là `/experiment-standard.html`.

| Mục       | Nội dung cần ghi                                                                               |
| --------- | ---------------------------------------------------------------------------------------------- |
| Hồ sơ     | ID, slug, phiên bản, lớp, chủ đề, thời lượng, kiến thức nền, tác giả, người duyệt, ngày        |
| Mục tiêu  | Động từ quan sát được, tiêu chí đạt, câu hỏi dẫn nhập, hiểu lầm phổ biến                       |
| Thiết bị  | Danh sách, đơn vị, chuẩn bị, cách thực hiện tại lớp và điểm dừng an toàn                       |
| Mô hình   | Công thức, quy ước dấu, điều kiện đầu, giả thiết, phạm vi đúng, tài liệu                       |
| Thông số  | Tên, ký hiệu, SI, bước, min/max, mặc định, thông báo lỗi, biến kiểm soát                       |
| Trình tự  | Dự đoán → thử → ghi → so sánh → giải thích → áp dụng                                           |
| Giao diện | Label, hướng dẫn nút, focus, thông báo, đặt lại, trạng thái rỗng, mạng lỗi, giảm chuyển động   |
| Dữ liệu   | Cột và đơn vị, số chữ số, CSV, cỡ mẫu, lưu/không lưu, mô phỏng/đo thật, trục đồ thị            |
| Gợi ý     | Khi nào xuất hiện, sai lầm nào được phản hồi, nguồn dữ liệu, gợi ý khi AI lỗi                  |
| Đánh giá  | Rubric dự đoán, kiểm soát biến, đọc số liệu, sai số, áp dụng                                   |
| Kiểm thử  | Ca chuẩn tính tay, ca biên, số 0, đổi hai biến, giới hạn lượt, đặt lại, bàn phím, màn hình nhỏ |
| Duyệt     | Người duyệt chuyên môn, UX, phiên bản đã kiểm tra, thay đổi cần duyệt lại                      |

**Bài Newton mẫu:** 4 N / 2 kg = 2 m/s², quãng đường 4 m sau 2 s. Giữ 4 N và tăng lên 4 kg → 1 m/s² và 2 m. Giữ 2 kg và tăng lên 8 N → 4 m/s² và 8 m. Lực 0 N → 0 m/s². Thời gian hoạt ảnh là 2 giây. Vị trí trên hình là tỉ lệ minh họa của thước ảo 24 m.

**Rubric mẫu:** Mỗi mục 0–2 điểm: dự đoán có lý do, chỉ đổi một biến, viện dẫn hai kết quả, giải thích mô hình và nêu ít nhất một nguồn sai số khi đo thật.

**Dữ liệu gửi trợ lý:** tối đa hai lượt gần nhất, chỉ lực và khối lượng. Backend tự tính gia tốc. Phản hồi văn bản tối đa khoảng 90 từ, không trả HTML. Luôn có gợi ý dựa trên quy tắc khi không kết nối AI.

## Mẫu để sao chép cho bài mới

```text
ID / slug / phiên bản:
Tên bài / lớp / chủ đề / thời lượng / kiến thức nền:
Tác giả / người duyệt Vật lý / người duyệt UX:
Mục tiêu quan sát được và tiêu chí đạt:
Câu hỏi vào bài / các dự đoán và hiểu lầm thường gặp:
Dụng cụ thật / chuẩn bị / điều kiện dừng:
Giả thiết / điều kiện đầu / quy ước dấu / phương trình / nguồn:
Biến điều chỉnh [tên, SI, mặc định, min, max, bước]:
Biến kiểm soát / đầu ra [tên, SI, độ chính xác]:
Trình tự thao tác và cách học sinh biết từng bước đã hoàn thành:
Bảng số liệu / đồ thị / đơn vị / tên cột CSV / giới hạn lượt:
Trạng thái ban đầu / đã chọn / có kết quả / lỗi / tải CSV / đặt lại:
Các điều kiện xuất hiện gợi ý và nội dung phản hồi tương ứng:
Khi dùng AI [dữ liệu tối thiểu, giới hạn, cách xác định gợi ý đúng]:
Đối chiếu với số đo thật / nguồn sai số / kết luận học sinh phải nộp:
Rubric [minh chứng ở từng mức, điểm tối đa]:
Ca kiểm thử [đầu vào, đầu ra chuẩn, điều kiện đạt]:
Bằng chứng xác nhận [thiết bị, trình duyệt, phiên bản, ngày, người duyệt]:
```

## Các ca duyệt bắt buộc

- Tính tay ít nhất ba bộ thông số, gồm mặc định và một giá trị biên. So sánh cả số hiển thị lẫn dữ liệu CSV. Nếu có làm tròn, ghi sai số làm tròn chấp nhận được.
- Chạy cả hai cách đổi biến và thử trường hợp đổi cả hai. Trợ lý chỉ kết luận quan hệ nhân quả khi bài thử giữ các biến kiểm soát phù hợp.
- Thử thao tác khi chưa chọn dự đoán, khi bảng rỗng, khi đầy bảng, khi chạy liên tiếp và khi đặt lại giữa hoạt ảnh. Khi có AI, thử cả phản hồi chậm, mất mạng, chưa đăng nhập và quá giới hạn.
- Dùng Tab, Shift+Tab, Enter, Space và các phím mũi tên cho thanh trượt. Kiểm tra focus hiển thị rõ, trạng thái được thông báo và đọc được bằng trình đọc màn hình. Thử cả khi bật giảm chuyển động.
- Kiểm tra dọc và ngang trên điện thoại, tablet và desktop. Chữ, nút và bảng phải sử dụng được ở 320 px, dùng vùng cuộn riêng cho bảng dài.
- Mở CSV trong bảng tính và đối chiếu thứ tự lượt, dấu thập phân, tên cột và đơn vị. Kiểm tra nút đặt lại không làm mất dữ liệu đã tải.
- Để trạng thái **Chờ duyệt** nếu thiếu kết quả ca kiểm thử hoặc thiếu người duyệt chuyên môn. Ghi lại các mục cần duyệt lại khi đổi công thức, quy trình và dữ liệu AI.

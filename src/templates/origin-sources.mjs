// Evidence quoted in story.html. Every page was opened and its headline, date and figures checked on
// 24 December 2026; see docs/ORIGIN-STORY.md before changing a number or adding a source.
export const report = {
  title:
    'Báo cáo Kết quả thực hiện nhiệm vụ, giải pháp trọng tâm năm học 2024 - 2025 và phương hướng, nhiệm vụ trọng tâm năm học 2025 - 2026',
  publisher: 'Bộ Giáo dục và Đào tạo',
  date: '2025-08-22',
  where: 'trang 33, mục 7b',
  url: 'https://binhan.gialai.gov.vn/upload/105759/fck/ubnd/B%C3%A1o%20c%C3%A1o%20HNTKNH%202024-2025%20%282025_08_19%29.pdf#page=33',
  // Share of the required minimum teaching equipment that schools have, in percent. All subjects.
  levels: [
    ['Mầm non', 51.1],
    ['Tiểu học', 48.33],
    ['THCS', 46.32],
    ['THPT', 38.73],
  ],
  average: 50.63,
  // The press already quoted 50.63% for the 2023-2024 school year, with other figures for each level.
  averageBefore: 'https://tuoitre.vn/plo/bo-gddt-trung-binh-moi-lop-tieu-hoc-co-316-hoc-sinh-post805891.html',
};

/** `title` is the original headline, word for word. `summary` is ours. */
export const articles = {
  giaoduc: {
    publisher: 'Giáo dục Việt Nam',
    date: '2022-11-17',
    title: 'Nhiều trường đang thiếu trang thiết bị khiến thầy trò phải dạy chay, học chay',
    summary:
      'Khi dụng cụ thực hành chưa đáp ứng yêu cầu, một số bài học phải dựa vào video, tranh ảnh, mô hình hoặc thiết bị của chương trình cũ.',
    url: 'https://giaoduc.net.vn/gdvn-post231187.gd',
  },
  vov: {
    publisher: 'VOV',
    date: '2024-02-14',
    title: 'Tỷ lệ thiết bị dạy học tối thiểu đáp ứng nhu cầu dạy học đạt hơn 54%',
    summary:
      'Sau bốn năm triển khai chương trình mới, hầu hết các địa phương vẫn thiếu thiết bị dạy học tối thiểu so với yêu cầu. Các tỷ lệ trong bài, gồm 54,3% trung bình cả nước và 58,9% ở THPT, thuộc kỳ số liệu trước nên không so trực tiếp được với báo cáo ở trên.',
    url: 'https://vov.gov.vn/ty-le-thiet-bi-day-hoc-toi-thieu-dap-ung-nhu-cau-day-hoc-dat-hon-54-dtnew-673741',
  },
  nld: {
    publisher: 'Người Lao Động',
    date: '2024-10-02',
    title: 'Chật vật với chương trình giáo dục phổ thông mới: Dạy “chay” vì thiếu thiết bị',
    summary:
      'Ở những nơi trang thiết bị chưa được bổ sung đầy đủ, giáo viên phải tìm nhiều cách để giữ chất lượng tiết học.',
    url: 'https://tuoitre.vn/nld/chat-vat-voi-chuong-trinh-giao-duc-pho-thong-moi-day-chay-vi-thieu-thiet-bi-196241001203739895.htm',
  },
  dantri: {
    publisher: 'Dân trí',
    date: '2025-01-31',
    title: 'Thầy giáo vật lý hơn 20 năm làm dụng cụ thí nghiệm dạy học sinh trường làng',
    summary:
      'Từ chai nhựa, ống nhựa, vỏ lon và bìa carton, thầy Nguyễn Viết Đồng ở Trường THPT Mỹ Đức A, Hà Nội, cùng học trò làm ra dụng cụ để tận mắt quan sát các hiện tượng Vật lí.',
    url: 'https://dantri.com.vn/giao-duc/thay-giao-vat-ly-hon-20-nam-lam-dung-cu-thi-nghiem-day-hoc-sinh-truong-lang-20250125230420115.htm',
  },
  thoidai: {
    publisher: 'Giáo dục & Thời đại',
    date: '2024-03-25',
    title: 'Học sinh, sinh viên chế tạo thành công bộ thí nghiệm Vật lý',
    summary:
      'Ba học sinh lớp 11 ở Thái Bình và một sinh viên tự thiết kế bốn bộ thí nghiệm về chuyển động và dao động tắt dần. Khi được trao cơ hội, chính người học cũng tìm ra lời giải.',
    url: 'https://giaoducthoidai.vn/hoc-sinh-sinh-vien-che-tao-thanh-cong-bo-thi-nghiem-vat-ly-post676516.html',
  },
};
export const paper = {
  author: 'Nghiêm Hồng Trung',
  title: 'Thiết kế chế tạo và sử dụng bộ thí nghiệm khảo sát hợp lực đồng quy',
  journal: 'Tạp chí Khoa học và Công nghệ, Đại học Thái Nguyên, tập 229, số 01/S, 2024, tr. 47–55',
  url: 'https://vjol.info.vn/tnu/vi/article/view/90410/',
};

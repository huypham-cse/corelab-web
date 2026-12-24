import { $, $$ } from '../lib/dom.js';

export function initPolicyDialog() {
  $$('[data-policy]').forEach((button) =>
    button.addEventListener('click', () => {
      const dialog = $('#policy-dialog');
      $('h2', dialog).textContent = button.dataset.policy === 'privacy' ? 'Bảo mật' : 'Điều khoản';
      $('p', dialog).textContent =
        button.dataset.policy === 'privacy'
          ? 'Thông tin đăng ký được lưu bằng Supabase Auth. Mỗi tài khoản chỉ được truy cập hồ sơ và lịch sử của chính mình. Thông tin liên hệ kê khai khi tạo phiếu đóng góp chỉ dùng cho việc đối soát của nhóm vận hành. Bạn có thể đăng xuất để kết thúc phiên trên thiết bị.'
          : 'CoreLab cung cấp mô phỏng Vật lý cho học sinh. Quỹ chỉ ghi nhận khoản chuyển khoản đã được đối soát qua Casso.';
      dialog.showModal();
    }),
  );
  $('.dialog-close')?.addEventListener('click', () => $('#policy-dialog').close());
}

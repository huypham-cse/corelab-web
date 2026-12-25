import { $, $$ } from '../lib/dom.js';

export function initPolicyDialog() {
  $$('[data-policy]').forEach((button) =>
    button.addEventListener('click', () => {
      const dialog = $('#policy-dialog');
      $('h2', dialog).textContent = button.dataset.policy === 'privacy' ? 'Bảo mật' : 'Điều khoản';
      $('p', dialog).textContent =
        button.dataset.policy === 'privacy'
          ? 'Phiếu số liệu được giữ trên trình duyệt của bạn. Khi bạn bấm lưu vào tài khoản, bản tóm tắt của phiếu được gửi lên Supabase, dịch vụ lưu trữ của CoreLab. Mỗi tài khoản chỉ xem được hồ sơ, phiếu và khoản đóng góp của chính mình. Tên và email khi góp quỹ chỉ dùng để xác nhận khoản góp với ngân hàng.'
          : 'Phòng thí nghiệm ảo dùng cho việc học. Số liệu mô phỏng không thay thế số đo trên dụng cụ thật. Quỹ chỉ ghi nhận khoản chuyển khoản đã xác nhận với ngân hàng, qua Casso hoặc theo sao kê.';
      dialog.showModal();
    }),
  );
  $('.dialog-close')?.addEventListener('click', () => $('#policy-dialog').close());
}

import { doc, field } from './components.js';

// Public contact channels, shown first on this page. Each one appears only once it is filled in.
const channels = {
  email: 'corelab.opc2026@gmail.com',
  fanpage: '', // full address, for example 'https://www.facebook.com/example'
};
const direct = [
  channels.email && `<li><span>Email</span><a href="mailto:${channels.email}">${channels.email}</a></li>`,
  channels.fanpage &&
    `<li><span>Fanpage</span><a href="${channels.fanpage}" target="_blank" rel="noopener">${channels.fanpage.replace(/^https?:\/\/(www\.)?/, '')}<span class="sr-only"> (mở tab mới)</span></a></li>`,
].filter(Boolean);

export const contactPages = {};
contactPages['contact.html'] = doc(
  'Liên hệ',
  'contact.html',
  `<section class="contact"><div class="contact-text"><h1>Nhắn cho <br>CoreLab</h1>${direct.length ? `<ul class="contact-direct">${direct.join('')}</ul>` : ''}<dl><div><dt>Hộp kit thiếu hoặc hỏng món</dt><dd>Ghi tên món theo danh sách ở mặt trong nắp hộp để được gửi bù.</dd></div><div><dt>Giáo viên muốn dùng trong lớp</dt><dd>Cho biết khối lớp và thí nghiệm bạn quan tâm.</dd></div><div><dt>Khoản góp chưa được ghi nhận</dt><dd>Gửi số tiền, ngày chuyển và ghi chú chuyển khoản. Đừng gửi mật khẩu hay mã OTP.</dd></div></dl></div>
 <form class="contact-form" id="contact-form"><p class="fine">Bạn cần <a class="text-link" href="./login.html?next=contact.html">đăng nhập</a> để gửi lời nhắn.</p>${field('contact-name', 'Họ và tên', 'text', 'required autocomplete="name" minlength="2" maxlength="120"')}${field('contact-email', 'Email', 'email', 'required autocomplete="email" maxlength="254"')}<label class="field" for="contact-message"><span>Lời nhắn</span><textarea id="contact-message" name="message" rows="7" required maxlength="5000"></textarea></label><p class="form-status" role="status" aria-live="polite"></p><button class="button" type="submit">Gửi lời nhắn</button></form></section>`,
);

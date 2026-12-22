import { doc, field, hero } from './components.js';

export const contactPages = {};
contactPages['contact.html'] = doc(
  'Liên hệ',
  'contact.html',
  `${hero()}<section class="contact-section"><div class="contact-details"><h1>LIÊN HỆ</h1><dl><dt>Trao đổi với CoreLab</dt><dd>Dùng biểu mẫu để hỏi về bài học, bộ dụng cụ hoặc hợp tác với team.</dd></dl></div><form class="contact-form" id="contact-form"><h2>GỬI THÔNG TIN</h2>${field('contact-name', 'HỌ VÀ TÊN', 'text', 'required autocomplete="name" maxlength="120"')}${field('contact-email', 'GMAIL', 'email', 'required autocomplete="email" maxlength="254"')}<label class="field" for="contact-message"><span>LỜI NHẮN GỬI</span><textarea id="contact-message" name="message" required maxlength="5000"></textarea></label><p class="form-status" aria-live="polite"></p><button class="button" type="submit">GỬI</button></form></section>`,
);

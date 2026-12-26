import { $ } from '../lib/dom.js';
import { backend } from '../lib/supabase.js';
import { onForm, status } from '../ui/forms.js';
import { sendSheet } from '../ui/letter.js';

export function initContact() {
  onForm('#contact-form', async (data, form) => {
    const { auth, supabase } = await backend();
    const user = await auth.user();
    if (!user) {
      status(form, 'Bạn cần đăng nhập để gửi thông tin.');
      const a = document.createElement('a');
      a.href = './login.html?next=contact.html';
      a.textContent = 'Đăng nhập';
      a.className = 'text-link';
      $('.form-status', form).append(' ', a);
      return;
    }
    const { error } = await supabase.from('contact_messages').insert({
      user_id: user.id,
      full_name: data.get('contact-name').trim(),
      email: data.get('contact-email').trim(),
      message: data.get('message').trim(),
    });
    if (error) throw error;
    const gone = sendSheet(form);
    form.reset();
    // The message is already saved, so a failed animation must not read as a failed send.
    await gone.catch(() => {});
    status(form, 'Đã gửi thông tin. Cảm ơn bạn đã liên hệ CoreLab.');
  });
}

// Donation checkout: donor details, amount and message, QR code, then confirmation from the bank reconciliation.
import { transferNote } from '../../supabase/functions/corelab-donate/note.mjs';
import { vietQr } from '../lib/vietqr.js';
import { validate } from '../ui/forms.js';

const currency = (n) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';

export async function initLiveDonations(supabase) {
  const get = (id) => document.getElementById(id);
  const root = get('live-donation');
  if (!root) return;
  const { default: qrcode } = await import('qrcode-generator');
  // checking, open, pay or paid. With data-trial there is no receiving account yet. The stylesheet shows the matching parts.
  const setState = (name) => (root.dataset.state = name);
  const form = get('live-donation-form');
  const note = get('live-donation-status');
  const amount = get('live-donation-amount');
  const payment = get('live-payment');
  const heading = get('live-payment-heading');
  const submit = form.querySelector('[type=submit]');
  const checkButton = get('live-payment-check');
  const copyButton = get('live-payment-copy');
  const qr = get('live-payment-qr');
  const donor = get('live-donation-name');
  const message = get('live-donation-message');
  let enabled = false;
  let id = sessionStorage.getItem('corelab-receipt') || crypto.randomUUID();
  let timer;
  let current;
  let sequence = 0;
  function step(number) {
    document.querySelectorAll('[data-donate-section]').forEach((section) => {
      section.hidden = section.disabled = Number(section.dataset.donateSection) !== number;
    });
    document.querySelectorAll('.donate-progress li').forEach((item, index) => {
      item.toggleAttribute('data-done', index + 1 < number);
      if (index + 1 === number) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
  }
  async function request(body) {
    const { data, error } = await supabase.functions.invoke('corelab-donate', { body });
    if (error) throw error;
    return data;
  }
  function drawQr({ amount, code, bank }) {
    const text = bank
      ? vietQr({ ...bank, amount, note: code })
      : `CORELAB - MA THU, CHUA CHUYEN TIEN DUOC\nSo tien: ${amount} VND\nGhi chu: ${code}`;
    const cells = qrcode(0, 'M');
    cells.addData(text);
    cells.make();
    qr.src = cells.createDataURL(8, 32);
    qr.alt = bank ? 'Mã VietQR cho khoản đóng góp này' : 'Mã QR thử, chưa chuyển tiền được';
  }
  function show(data) {
    const { bank, paid_at } = data;
    // The code stays the same while the page checks for the money, so it is drawn once per receiving account.
    if (!paid_at && (!current || current.bank?.account !== bank?.account)) drawQr(data);
    current = data;
    form.hidden = true;
    payment.hidden = false;
    step(paid_at ? 4 : 3);
    setState(paid_at ? 'paid' : 'pay');
    root.toggleAttribute('data-trial', !bank && !paid_at);
    heading.textContent = paid_at ? 'Đã nhận khoản đóng góp' : bank ? 'Quét mã để chuyển khoản' : 'Mã QR của bạn';
    note.textContent = paid_at
      ? 'Ngân hàng đã báo có. Khoản góp của bạn đã vào tổng quỹ. Cảm ơn bạn!'
      : bank
        ? bank.auto
          ? 'Đang chờ ngân hàng báo có. Trang tự kiểm tra lại sau mỗi 12 giây.'
          : 'Khoản này đã được lưu ở trạng thái chờ. CoreLab đối chiếu sao kê ngân hàng rồi mới cộng vào quỹ.'
        : 'CoreLab chưa mở tài khoản nhận, nên đây là mã thử. ' +
          (data.unsaved ? 'Khoản này chưa được lưu.' : 'Khoản này đã được lưu ở trạng thái chờ.');
    get('live-bank-name').textContent = bank?.name;
    get('live-bank-account').textContent = bank?.account;
    get('live-pay-amount').textContent = currency(data.amount);
    get('live-pay-code').textContent = data.code;
    clearTimeout(timer);
    if (bank?.auto && !paid_at) timer = setTimeout(poll, 12000);
  }
  async function poll() {
    const attempt = sequence;
    clearTimeout(timer);
    try {
      const data = await request({ action: 'status', id });
      if (sequence === attempt) show(data);
    } catch {
      if (sequence !== attempt) return;
      note.textContent = 'Chưa kiểm tra được giao dịch. Bạn có thể thử lại.';
      timer = setTimeout(poll, 12000);
    }
  }
  try {
    enabled = (await request({ action: 'ready' })).enabled;
  } catch {
    /* No donation service yet: the checkout still works with a trial code. */
  }
  setState('open');
  form.hidden = false;
  note.hidden = true;
  const presets = [...form.querySelectorAll('[data-preset]')];
  const describe = () => {
    presets.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.preset === amount.value)));
    get('live-amount-text').textContent = amount.validity.valid ? `Bạn góp ${currency(Number(amount.value))}` : '';
    get('live-note-preview').textContent = transferNote({
      name: donor.value,
      message: message.value,
      time: Date.now(),
    }).replace(/-\d{14}/, '-(giờ ngày tháng năm)');
  };
  form.addEventListener('input', describe);
  describe();
  presets.forEach((button) =>
    button.addEventListener('click', () => {
      amount.value = button.dataset.preset;
      amount.dispatchEvent(new Event('input', { bubbles: true }));
    }),
  );
  get('live-donation-next').addEventListener('click', () => {
    if (!validate(form.querySelector('[data-donate-section="1"]'))) return;
    step(2);
    amount.focus();
  });
  get('live-donation-back').addEventListener('click', () => {
    step(1);
    donor.focus();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.querySelector('[data-donate-section="2"]').disabled) return get('live-donation-next').click();
    if (submit.disabled || !amount.validity.valid || !validate(form)) return;
    submit.disabled = true;
    const body = {
      action: 'create',
      id,
      amount: Number(amount.value),
      name: donor.value.trim(),
      email: get('live-donation-email').value,
      message: message.value.trim(),
      anonymous: get('live-donation-anon').checked,
    };
    // Keep this id for retries if the request arrives but the response gets lost.
    sessionStorage.setItem('corelab-receipt', id);
    try {
      const data = await request(body).catch((error) => {
        if (enabled) throw error;
        const code = transferNote({ ...body, time: Date.now() });
        return { id, code, amount: body.amount, paid_at: null, bank: null, unsaved: true };
      });
      note.hidden = false;
      show(data);
      heading.tabIndex = -1;
      heading.focus();
    } catch {
      note.hidden = false;
      note.textContent = 'Chưa tạo được mã QR. Hãy thử lại với cùng thông tin.';
    } finally {
      submit.disabled = false;
    }
  });
  checkButton.addEventListener('click', poll);
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      note.textContent = 'Đã sao chép ghi chú chuyển khoản.';
    } catch {
      note.textContent = 'Hãy sao chép thủ công dòng Ghi chú chuyển khoản.';
    }
  });
  get('live-payment-new').addEventListener('click', () => {
    sequence++;
    clearTimeout(timer);
    current = undefined;
    id = crypto.randomUUID();
    sessionStorage.removeItem('corelab-receipt');
    root.removeAttribute('data-trial');
    form.reset();
    describe();
    setState('open');
    step(1);
    payment.hidden = note.hidden = true;
    form.hidden = false;
    donor.focus();
  });
  if (sessionStorage.getItem('corelab-receipt')) {
    try {
      const data = await request({ action: 'status', id });
      note.hidden = false;
      show(data);
    } catch {
      /* A retry on submit will reuse the same receipt id. */
    }
  }
}

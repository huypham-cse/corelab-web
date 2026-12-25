// Donation checkout: amount, donor details, VietQR, then confirmation from the bank reconciliation.
import { validate } from '../ui/forms.js';

const currency = (n) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';

export async function initLiveDonations(supabase) {
  const get = (id) => document.getElementById(id);
  const root = get('live-donation');
  if (!root) return;
  // checking, closed, open, pay or paid. The stylesheet shows the matching parts.
  const setState = (name) => (root.dataset.state = name);
  if (!supabase) return setState('closed');
  const form = get('live-donation-form');
  const note = get('live-donation-status');
  const amount = get('live-donation-amount');
  const payment = get('live-payment');
  const heading = get('live-payment-heading');
  const submit = form.querySelector('[type=submit]');
  const checkButton = get('live-payment-check');
  const copyButton = get('live-payment-copy');
  const qr = get('live-payment-qr');
  // The transfer details below the code are enough on their own when the image service is down.
  qr.addEventListener('error', () => (qr.hidden = true));
  // The random receipt ID is the only persisted value. Never store donor details or passwords.
  const receiptKey = 'corelab-receipt';
  const receipt = () => {
    try {
      return localStorage.getItem(receiptKey) || sessionStorage.getItem(receiptKey);
    } catch {
      return null;
    }
  };
  const remember = (value) => {
    for (const storage of [() => localStorage, () => sessionStorage]) {
      try {
        value ? storage().setItem(receiptKey, value) : storage().removeItem(receiptKey);
      } catch {
        /* Checkout still works when browser storage is blocked. */
      }
    }
  };
  let id = receipt() || crypto.randomUUID();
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
    const { data, error } = await supabase.functions.invoke('corelab-donate', {
      body,
    });
    if (error) throw error;
    return data;
  }
  function show(data) {
    current = data;
    form.hidden = true;
    payment.hidden = false;
    step(data.paid_at ? 4 : 3);
    setState(data.paid_at ? 'paid' : 'pay');
    heading.textContent = data.paid_at ? 'Đã nhận khoản đóng góp' : 'Quét mã để chuyển khoản';
    note.textContent = data.paid_at
      ? 'Ngân hàng đã báo có. Cảm ơn bạn đã góp cho bộ kit CoreLab.'
      : 'Đang chờ ngân hàng báo có. Trang tự kiểm tra lại sau mỗi 12 giây.';
    get('live-bank-name').textContent = data.bank.name;
    get('live-bank-account').textContent = data.bank.account;
    get('live-pay-amount').textContent = currency(data.amount);
    get('live-pay-code').textContent = data.code;
    const params = new URLSearchParams({
      amount: String(data.amount),
      addInfo: data.code,
    });
    const first = !qr.getAttribute('src');
    if (!data.paid_at && first)
      qr.src = 'https://img.vietqr.io/image/' + data.bank.bin + '-' + data.bank.account + '-compact2.png?' + params;
    if (data.paid_at || first) qr.hidden = Boolean(data.paid_at);
    checkButton.hidden = copyButton.hidden = Boolean(data.paid_at);
    if (data.paid_at) clearTimeout(timer);
  }
  async function poll() {
    const attempt = sequence;
    clearTimeout(timer);
    try {
      const data = await request({ action: 'status', id });
      if (sequence === attempt) show(data);
    } catch {
      if (sequence === attempt) note.textContent = 'Chưa kiểm tra được giao dịch. Bạn có thể thử lại.';
    } finally {
      if (sequence === attempt && current && !current.paid_at) timer = setTimeout(poll, 12000);
    }
  }
  try {
    const data = await request({ action: 'ready' });
    if (!data.enabled) {
      setState('closed');
      return;
    }
  } catch {
    // An unconfigured service and a network failure look the same from the browser, so the text claims neither.
    get('live-closed-title').textContent = 'Kênh đóng góp chưa sẵn sàng';
    get('live-closed-text').textContent =
      'Trang chưa kết nối được với kênh đóng góp. Bạn có thể tải lại trang sau ít phút, hoặc giúp bằng những cách này:';
    setState('closed');
    return;
  }
  setState('open');
  form.hidden = false;
  note.hidden = true;
  // Prefill from the authenticated user's profile, without overwriting typed input.
  supabase.auth
    .getUser()
    .then(async ({ data }) => {
      const user = data?.user;
      if (!user) return;
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle();
      const nameInput = get('live-donation-name');
      const emailInput = get('live-donation-email');
      if (!nameInput.value) nameInput.value = profile?.full_name || user.user_metadata?.full_name || '';
      if (!emailInput.value) emailInput.value = user.email || '';
    })
    .catch(() => {});
  const presets = [...form.querySelectorAll('[data-preset]')];
  const describe = () => {
    presets.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.preset === amount.value)));
    get('live-amount-text').textContent = amount.validity.valid ? `Bạn góp ${currency(Number(amount.value))}` : '';
  };
  amount.addEventListener('input', describe);
  presets.forEach((button) =>
    button.addEventListener('click', () => {
      amount.value = button.dataset.preset;
      amount.dispatchEvent(new Event('input', { bubbles: true }));
    }),
  );
  get('live-donation-next').addEventListener('click', () => {
    if (!validate(form.querySelector('[data-donate-section="1"]'))) return;
    step(2);
    get('live-step-amount').textContent = currency(Number(amount.value));
    get('live-donation-name').focus();
  });
  get('live-donation-back').addEventListener('click', () => {
    step(1);
    amount.focus();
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
      name: get('live-donation-name').value,
      email: get('live-donation-email').value,
      anonymous: get('live-donation-anon').checked,
    };
    // Keep this id for retries if the request arrives but the response gets lost.
    remember(id);
    try {
      const data = await request(body);
      note.hidden = false;
      show(data);
      heading.tabIndex = -1;
      heading.focus();
      if (!data.paid_at) timer = setTimeout(poll, 12000);
    } catch {
      note.hidden = false;
      note.textContent = 'Chưa tải được mã chuyển khoản. Hãy thử lại với cùng thông tin.';
    } finally {
      submit.disabled = false;
    }
  });
  checkButton.addEventListener('click', poll);
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      note.textContent = 'Đã sao chép mã chuyển khoản. Hãy giữ nguyên mã khi chuyển tiền.';
    } catch {
      note.textContent = 'Hãy sao chép thủ công mã hiển thị ở mục Nội dung chuyển khoản.';
    }
  });
  get('live-payment-new').addEventListener('click', () => {
    sequence++;
    clearTimeout(timer);
    current = undefined;
    id = crypto.randomUUID();
    remember(null);
    qr.removeAttribute('src');
    const name = get('live-donation-name').value;
    const email = get('live-donation-email').value;
    form.reset();
    get('live-donation-name').value = name;
    get('live-donation-email').value = email;
    describe();
    setState('open');
    step(1);
    payment.hidden = note.hidden = true;
    form.hidden = false;
    amount.focus();
  });
  if (receipt()) {
    try {
      const data = await request({ action: 'status', id });
      note.hidden = false;
      show(data);
      if (!data.paid_at) timer = setTimeout(poll, 12000);
    } catch {
      /* A retry on submit will reuse the same receipt id. */
    }
  }
}

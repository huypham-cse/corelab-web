const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export async function initLiveDonations(supabase) {
  const get = (id) => document.getElementById(id);
  const total = get('campaign-total');
  if (!supabase) {
    if (total) total.textContent = 'Chưa kết nối nguồn dữ liệu của quỹ.';
    const status = get('live-donation-status');
    if (status) status.textContent = 'Kênh đóng góp hiện chưa sẵn sàng.';
    return;
  }
  if (total) {
    const { data, error } = await supabase.rpc('corelab_fund_total').single();
    total.textContent = error
      ? 'Chưa tải được tiến độ. Vui lòng thử lại sau.'
      : currency.format(data.total) + ' đã xác nhận · ' + data.count + ' lượt đóng góp';
  }
  if (!get('live-donation')) return;
  const form = get('live-donation-form');
  const note = get('live-donation-status');
  const amount = get('live-donation-amount');
  const payment = get('live-payment');
  const heading = get('live-payment-heading');
  const submit = form.querySelector('[type=submit]');
  const checkButton = get('live-payment-check');
  const copyButton = get('live-payment-copy');
  const qr = get('live-payment-qr');
  let id = sessionStorage.getItem('corelab-receipt') || crypto.randomUUID();
  let timer;
  let current;
  let sequence = 0;
  function step(number) {
    document.querySelectorAll('[data-donate-section]').forEach((section) => {
      section.hidden = section.disabled = Number(section.dataset.donateSection) !== number;
    });
    document.querySelectorAll('.donate-progress li').forEach((item, index) => {
      if (index + 1 === number) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
  }
  async function request(body) {
    const { data, error } = await supabase.functions.invoke('corelab-donate', { body });
    if (error) throw error;
    return data;
  }
  function show(data) {
    current = data;
    form.hidden = true;
    payment.hidden = false;
    step(data.paid_at ? 4 : 3);
    heading.textContent = data.paid_at ? 'Đã nhận khoản đóng góp' : 'Chuyển khoản qua VietQR';
    note.textContent = data.paid_at
      ? 'Casso đã xác nhận giao dịch. Cảm ơn bạn đã đồng hành cùng CoreLab.'
      : 'Đang chờ giao dịch khớp từ ngân hàng.';
    get('live-bank-name').textContent = data.bank.name;
    get('live-bank-account').textContent = data.bank.account;
    get('live-pay-amount').textContent = currency.format(data.amount);
    get('live-pay-code').textContent = data.code;
    const params = new URLSearchParams({ amount: String(data.amount), addInfo: data.code });
    if (!data.paid_at && !qr.getAttribute('src'))
      qr.src = 'https://img.vietqr.io/image/' + data.bank.bin + '-' + data.bank.account + '-compact2.png?' + params;
    qr.hidden = checkButton.hidden = copyButton.hidden = Boolean(data.paid_at);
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
      note.textContent = 'Quỹ chưa mở nhận chuyển khoản.';
      return;
    }
  } catch {
    note.textContent = 'Kênh đóng góp hiện chưa sẵn sàng. Vui lòng quay lại sau.';
    return;
  }
  form.hidden = false;
  note.hidden = true;
  form.querySelectorAll('[data-preset]').forEach((button) =>
    button.addEventListener('click', () => {
      amount.value = button.dataset.preset;
    }),
  );
  get('live-donation-next').addEventListener('click', () => {
    if (!amount.reportValidity()) return;
    step(2);
    get('live-donation-name').focus();
  });
  get('live-donation-back').addEventListener('click', () => {
    step(1);
    amount.focus();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.querySelector('[data-donate-section="2"]').disabled) return get('live-donation-next').click();
    if (!amount.validity.valid || submit.disabled) return;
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
    sessionStorage.setItem('corelab-receipt', id);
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
      note.textContent = 'Đã sao chép nội dung chuyển khoản.';
    } catch {
      note.textContent = 'Hãy sao chép thủ công mã hiển thị ở mục Nội dung chuyển khoản.';
    }
  });
  get('live-payment-new').addEventListener('click', () => {
    sequence++;
    clearTimeout(timer);
    current = undefined;
    id = crypto.randomUUID();
    sessionStorage.removeItem('corelab-receipt');
    qr.removeAttribute('src');
    form.reset();
    step(1);
    payment.hidden = note.hidden = true;
    form.hidden = false;
    amount.focus();
  });
  if (sessionStorage.getItem('corelab-receipt')) {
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

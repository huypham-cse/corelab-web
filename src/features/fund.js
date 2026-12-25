// Verified fund total. The only source is corelab_fund_total(), which counts reconciled transfers.
const money = (n) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
const POLL_MS = 60_000;

/** Nuts hanging from a rubber band, one per verified donation, up to the ten in the kit. */
function nutStack(count) {
  const shown = Math.min(count, 10);
  const length = 60 + shown * 5;
  const y = 14 + length;
  const nut = (i) => {
    const top = y + 22 + i * 17;
    return `<path d="M32 ${top}l8-3h20l8 3v10l-8 3H40l-8-3z" fill="#aeb9ca" stroke="#0b2c7d" stroke-width="1.5"/><path d="M42 ${top - 3}v16M58 ${top - 3}v16" stroke="#0b2c7d" stroke-opacity=".45"/>`;
  };
  const ticks = Array.from(
    { length: 28 },
    (_, i) => `<path d="M100 ${14 + i * 10}h-${i % 5 ? 7 : 13}" stroke="#8ea6dc" stroke-width="${i % 5 ? 1 : 2}"/>`,
  ).join('');
  return `<svg viewBox="0 0 100 300" role="img" aria-label="${count ? `${shown} đai ốc treo trên sợi thun` : 'Sợi thun chưa treo đai ốc nào'}">${ticks}<path d="M0 14h100" stroke="#8ea6dc" stroke-width="2"/><path d="M50 14c-9 ${length * 0.4} -9 ${length * 0.7} 0 ${length}c9 -${length * 0.3} 9 -${length * 0.6} 0 -${length}z" fill="none" stroke="#ffad42" stroke-width="3"/><circle cx="50" cy="13" r="5" fill="#e8751a"/><path d="M50 ${y - 3}c9 0 9 10 0 11c-6 1-6 8 0 9" fill="none" stroke="#dce6fa" stroke-width="2.5"/>${Array.from({ length: shown }, (_, i) => nut(i)).join('')}</svg>`;
}

export function initFund(supabase) {
  const root = document.querySelector('[data-fund]');
  if (!root) return;
  const get = (name) => root.querySelector(`[data-fund-${name}]`);
  const set = (name, text) => {
    const node = get(name);
    if (node && node.textContent !== text) node.textContent = text;
  };
  const board = root.id === 'fund-board';
  let previous = null;
  let count = 0;

  function total(value) {
    const node = get('total');
    const from = previous;
    previous = value;
    const write = (n) => (node.textContent = money(n));
    node.style.setProperty('--digits', money(value).length);
    // Only a real increase while the page is open is animated. The first figure appears as it is.
    if (from === null || from === value || matchMedia('(prefers-reduced-motion: reduce)').matches) return write(value);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1200);
      write(Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  async function loadLedger() {
    const body = root.parentElement.querySelector('#fund-ledger-rows');
    const message = root.parentElement.querySelector('#fund-ledger-status');
    if (!body || !message) return;
    try {
      const { data, error } = await supabase.rpc('corelab_fund_daily');
      if (error) throw error;
      const rows = data || [];
      body.replaceChildren(
        ...rows.map((item) => {
          const row = document.createElement('tr');
          const day = String(item.day).split('-').reverse().join('/');
          for (const value of [day, new Intl.NumberFormat('vi-VN').format(item.count), money(item.total)]) {
            row.insertCell().textContent = value;
          }
          return row;
        }),
      );
      message.textContent = rows.length
        ? 'Chỉ gồm các khoản đã được xác nhận.'
        : 'Chưa có khoản đóng góp nào được xác nhận.';
      body.closest('table').hidden = rows.length === 0;
    } catch {
      message.textContent = 'Chưa tải được sổ đóng góp. Vui lòng thử lại sau.';
    }
  }
  async function load() {
    let data = null;
    try {
      const result = supabase && (await supabase.rpc('corelab_fund_total').single());
      if (result && !result.error) data = result.data;
    } catch {
      /* Handled below as an unavailable state. */
    }
    if (!data) {
      if (previous === null) {
        set('total', 'Chưa có số liệu');
        get('total').style.setProperty('--digits', 15);
        set('count', '…');
        set('time', '…');
      }
      set(
        'note',
        previous === null
          ? 'Chưa kết nối được với sổ quỹ. Hãy tải lại trang sau ít phút.'
          : 'Mất kết nối với sổ quỹ. Đây là số liệu gần nhất.',
      );
      return;
    }
    count = Number(data.count);
    total(Number(data.total));
    set('count', new Intl.NumberFormat('vi-VN').format(count));
    set('time', new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
    set(
      'note',
      count
        ? board
          ? 'Tổng các khoản đã được ngân hàng báo có và đối soát.'
          : `Từ ${new Intl.NumberFormat('vi-VN').format(count)} lượt đóng góp.`
        : 'Chưa có khoản đóng góp nào được đối soát.',
    );
    if (get('nuts')) get('nuts').innerHTML = nutStack(count);
    if (count > 10) set('caption', 'Dây đã treo đủ 10 đai ốc của một bộ kit.');
    if (board) await loadLedger();
  }
  if (get('nuts')) get('nuts').innerHTML = nutStack(0);
  load();
  if (!board) return;
  setInterval(() => {
    if (!document.hidden) load();
  }, POLL_MS);
  const full = get('full');
  if (!document.fullscreenEnabled) full.hidden = true;
  full.addEventListener('click', () => root.requestFullscreen().catch(() => {}));
}

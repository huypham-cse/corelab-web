// Verified fund total. The only source is corelab_fund_total(), which counts reconciled transfers.
import { calm } from '../lib/device.js';
import { backend } from '../lib/supabase.js';

const money = (n) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
const POLL_MS = 15_000;

/** One slip goes through the four stages: with the scroll beside the list, by itself where it sits above it. */
function initSlip() {
  const slip = document.querySelector('.slip');
  if (!slip || calm()) return;
  const stages = [...document.querySelectorAll('.fund-path li')];
  const beside = matchMedia('(min-width: 900px)');
  const show = (at) => {
    if (slip.dataset.at === String(at)) return;
    slip.dataset.at = at;
    stages.forEach((stage, i) => stage.toggleAttribute('data-done', i < at));
  };
  const place = () => {
    if (!beside.matches) return;
    show(Math.max(1, stages.filter((stage) => stage.getBoundingClientRect().top < innerHeight * 0.62).length));
  };
  addEventListener('scroll', place, { passive: true });
  addEventListener('resize', place);
  show(1);
  place();
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting || beside.matches) return;
      observer.disconnect();
      [2, 3, 4].forEach((at, i) => setTimeout(() => !beside.matches && show(at), 900 + i * 1700));
    },
    { threshold: 0.7 },
  ).observe(slip);
}

export function initFund() {
  initSlip();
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
    if (from === null || from === value || calm()) return write(value);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1200);
      write(Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /** One drawn nut turns solid per verified donation, up to the ten in the kit. */
  function hang() {
    const art = get('nuts');
    if (!art) return;
    const shown = Math.min(count, 10);
    art.style.setProperty('--nuts', shown);
    art.setAttribute('aria-label', shown ? `${shown} đai ốc treo trên sợi thun` : 'Sợi thun chưa treo đai ốc nào');
    // A new nut sets the band swinging again.
    art.getAnimations().forEach((swing) => {
      swing.cancel();
      swing.play();
    });
  }
  async function load() {
    let data = null;
    try {
      const { supabase } = await backend();
      ({ data } = await supabase.rpc('corelab_fund_total').single());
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
    const changed = count !== Number(data.count);
    count = Number(data.count);
    total(Number(data.total));
    set('count', new Intl.NumberFormat('vi-VN').format(count));
    set('time', new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
    set(
      'note',
      count
        ? board
          ? 'Tổng các khoản đã xác nhận với ngân hàng.'
          : `Từ ${new Intl.NumberFormat('vi-VN').format(count)} lượt đóng góp.`
        : 'Chưa có khoản đóng góp nào được xác nhận với ngân hàng.',
    );
    if (changed) hang();
    if (count > 10) set('caption', 'Dây đã treo đủ 10 đai ốc của một bộ kit.');
  }
  load();
  if (!board) return;
  setInterval(() => {
    if (!document.hidden) load();
  }, POLL_MS);
  const full = get('full');
  if (!document.fullscreenEnabled) full.hidden = true;
  full.addEventListener('click', () => root.requestFullscreen().catch(() => {}));
}

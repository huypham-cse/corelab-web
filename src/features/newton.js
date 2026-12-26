import { calm } from '../lib/device.js';
import { backend } from '../lib/supabase.js';

export function measure(force, mass) {
  if (!Number.isInteger(force) || force < 0 || force > 12 || !Number.isInteger(mass) || mass < 1 || mass > 6)
    throw new RangeError('Thông số ngoài phạm vi.');
  const acceleration = force / mass;
  return { force, mass, acceleration, distance: 2 * acceleration };
}

export function compareRuns(runs, prediction) {
  if (runs.length < 2) return 'Ghi thêm một lượt đo và chỉ đổi lực hoặc khối lượng.';
  const previous = runs.at(-2);
  const current = runs.at(-1);
  const sameForce = previous.force === current.force;
  const sameMass = previous.mass === current.mass;
  if (sameForce && sameMass) return 'Hai lượt có cùng thông số. Hãy đổi đúng một biến.';
  if (!sameForce && !sameMass)
    return 'Bạn đã đổi cả hai biến. Giữ một biến cố định để biết biến còn lại ảnh hưởng ra sao.';
  if (sameMass) return 'Khi khối lượng không đổi, gia tốc thay đổi cùng tỉ lệ với lực. Đối chiếu hai số đo của bạn.';
  if (!current.force) return 'Lực tổng hợp bằng 0 nên gia tốc bằng 0 ở cả hai lượt. Thử lại với lực khác 0.';
  if (current.mass === 2 * previous.mass) {
    return prediction === 'half'
      ? 'Dự đoán phù hợp với lượt đo: khối lượng gấp đôi, gia tốc giảm một nửa.'
      : 'Hãy sửa dự đoán: ở hai lượt này, khối lượng gấp đôi và gia tốc giảm một nửa.';
  }
  return 'Khi lực không đổi, tăng khối lượng làm giảm gia tốc. Hãy thử tăng đúng gấp đôi và so sánh.';
}

export function initNewton() {
  const lab = document.querySelector('#newton-lab');
  if (!lab) return;
  const get = (id) => document.getElementById(id);
  const runs = [];
  const prediction = get('newton-prediction');
  const force = get('newton-force');
  const mass = get('newton-mass');
  const result = get('newton-result');
  const coach = get('newton-coach');
  const exportButton = get('newton-export');
  const aiButton = get('newton-ai');
  const aiResult = get('newton-ai-result');
  const cart = get('newton-cart');
  let animation;
  const startingHint = coach.textContent;
  const display = (value) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(value);
  const updateLabels = () => {
    get('force-value').textContent = force.value + ' N';
    get('mass-value').textContent = mass.value + ' kg';
  };
  force.addEventListener('input', updateLabels);
  mass.addEventListener('input', updateLabels);
  get('newton-run').addEventListener('click', () => {
    if (!prediction.value) {
      result.textContent = 'Hãy chọn dự đoán trước khi chạy.';
      prediction.focus();
      return;
    }
    if (runs.length === 30) {
      result.textContent = 'Đã đủ 30 lượt. Tải CSV rồi đặt lại để bắt đầu loạt đo mới.';
      return;
    }
    aiResult.textContent = '';
    const run = measure(Number(force.value), Number(mass.value));
    runs.push(run);
    const row = get('newton-rows').insertRow();
    [runs.length, run.force, run.mass, display(run.acceleration), display(run.distance)].forEach((value) => {
      row.insertCell().textContent = value;
    });
    result.textContent =
      'Gia tốc ' + display(run.acceleration) + ' m/s² · Quãng đường sau 2 giây ' + display(run.distance) + ' m.';
    coach.textContent = compareRuns(runs, prediction.value);
    exportButton.disabled = false;
    aiButton.hidden = import.meta.env.VITE_NEWTON_AI !== 'true';
    const end = (run.distance / 24) * (cart.parentElement.clientWidth - cart.offsetWidth);
    animation?.cancel();
    // With reduced motion the cart still moves to its end position, without the two-second travel.
    animation = cart.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + end + 'px)' }], {
      duration: calm() ? 0 : 2000,
      easing: 'ease-in',
      fill: 'forwards',
    });
  });
  get('newton-reset').addEventListener('click', () => {
    animation?.cancel();
    runs.length = 0;
    force.value = '4';
    mass.value = '2';
    prediction.value = '';
    updateLabels();
    get('newton-rows').replaceChildren();
    exportButton.disabled = true;
    aiButton.hidden = true;
    coach.textContent = startingHint;
    aiResult.textContent = '';
    result.textContent = 'Đã đặt lại bài thí nghiệm.';
  });
  exportButton.addEventListener('click', () => {
    const csv = [
      'run,force_N,mass_kg,acceleration_m_s2,distance_m',
      ...runs.map((run, index) => [index + 1, run.force, run.mass, run.acceleration, run.distance].join(',')),
    ].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'corelab-newton.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  aiButton.addEventListener('click', async () => {
    const observed = runs.at(-1);
    if (!observed) return;
    const { supabase } = await backend();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      aiResult.textContent = 'Hãy đăng nhập để hỏi trợ lý AI. Các lượt đo vẫn có thể tải thành CSV.';
      return;
    }
    if (runs.at(-1) !== observed) return;
    aiButton.disabled = true;
    aiResult.textContent = 'Đang lấy gợi ý…';
    try {
      const { data, error } = await supabase.functions.invoke('newton-coach', {
        body: { runs: runs.slice(-2).map(({ force, mass }) => ({ force, mass })) },
      });
      if (runs.at(-1) === observed)
        aiResult.textContent =
          error || !data?.hint ? 'Trợ lý AI chưa sẵn sàng. Bạn có thể dùng gợi ý theo số liệu ở trên.' : data.hint;
    } catch {
      if (runs.at(-1) === observed) aiResult.textContent = 'Không kết nối được trợ lý AI.';
    } finally {
      aiButton.disabled = false;
    }
  });
}

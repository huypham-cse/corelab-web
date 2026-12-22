export function pendulumPeriod(length, gravity) {
  return 2 * Math.PI * Math.sqrt(length / gravity);
}
export function projectileRange(speed, angle, gravity) {
  return (speed ** 2 * Math.sin(2 * angle)) / gravity;
}
export function initPhysics({ readStorage, saveStorage, toast }) {
  const canvas = document.querySelector('#physics-canvas');
  const ctx = canvas.getContext('2d');
  const stage = document.querySelector('.lab-stage');
  const select = document.querySelector('#experiment-type');
  const play = document.querySelector('#simulation-play');
  const explanation = document.querySelector('#physics-explanation');
  const parameters = [...document.querySelectorAll('[data-parameter]')];
  let playing = false;
  let elapsed = 0;
  let last;
  let frame;
  const problem = readStorage('corelab-problem', '');
  if (problem) document.querySelector('#lab-question').textContent = problem;
  const values = () => ({
    length: 0.2 + Number(parameters[0].value) / 50,
    angle: (Math.max(1, Number(parameters[1].value)) * 0.8 * Math.PI) / 180,
    gravity: 1 + Number(parameters[2].value) * 0.126,
    speed: Math.max(1, Number(parameters[0].value)) * 0.5,
  });
  const labels = () => {
    const projectile = select.value === 'projectile';
    const names = projectile
      ? ['VẬN TỐC BAN ĐẦU', 'GÓC NÉM', 'GIA TỐC TRỌNG TRƯỜNG']
      : ['CHIỀU DÀI DÂY', 'GÓC LỆCH BAN ĐẦU', 'GIA TỐC TRỌNG TRƯỜNG'];
    parameters.forEach((input, i) => {
      input.previousElementSibling.textContent = i < 3 ? names[i] : `CỘT THÔNG SỐ ${i + 1}`;
      input.disabled = i >= 3;
    });
  };
  // Name the active sliders and disable the spare ones before the first run, not only after it.
  labels();
  function draw() {
    const { length, angle, gravity, speed } = values();
    const w = canvas.width,
      h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#dce6f8';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
    }
    for (let i = 0; i < h; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
    ctx.strokeStyle = '#0b1f5c';
    ctx.fillStyle = '#2563eb';
    ctx.lineWidth = 5;
    if (select.value === 'pendulum') {
      const theta = angle * Math.cos(Math.sqrt(gravity / length) * elapsed);
      const l = 150 + length * 85;
      const x = w / 2 + Math.sin(theta) * l,
        y = 80 + Math.cos(theta) * l;
      ctx.beginPath();
      ctx.moveTo(w / 2, 80);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0b1f5c';
      ctx.fillRect(w / 2 - 70, 70, 140, 12);
      explanation.textContent = `Con lắc đơn: T = 2π√(L/g). Với L = ${length.toFixed(2)} m và g = ${gravity.toFixed(2)} m/s², chu kỳ gần đúng T = ${pendulumPeriod(length, gravity).toFixed(2)} s. Công thức chu kỳ dùng gần đúng góc nhỏ; biên độ lớn chỉ mang tính minh họa.`;
      document.querySelector('#physics-metrics').textContent =
        `Góc lệch: ${((theta * 180) / Math.PI).toFixed(1)}° · Thời gian: ${elapsed.toFixed(1)} s`;
    } else {
      const flight = (2 * speed * Math.sin(angle)) / gravity;
      const t = elapsed % Math.max(0.1, flight);
      const range = Math.max(1, projectileRange(speed, angle, gravity));
      const scale = Math.min((w - 100) / range, 10);
      const x = 50 + speed * Math.cos(angle) * t * scale;
      const y = h - 60 - (speed * Math.sin(angle) * t - 0.5 * gravity * t * t) * scale;
      ctx.beginPath();
      ctx.moveTo(30, h - 60);
      ctx.lineTo(w - 20, h - 60);
      ctx.stroke();
      ctx.strokeStyle = '#2563eb66';
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const tt = (flight * i) / 100;
        const xx = 50 + speed * Math.cos(angle) * tt * scale,
          yy = h - 60 - (speed * Math.sin(angle) * tt - 0.5 * gravity * tt * tt) * scale;
        i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
      explanation.textContent = `Chuyển động ném xiên bỏ qua sức cản: x = v₀ cos(α)t; y = v₀ sin(α)t − ½gt². Với v₀ = ${speed.toFixed(1)} m/s, α = ${((angle * 180) / Math.PI).toFixed(1)}°, tầm xa R = ${range.toFixed(2)} m và thời gian bay ${flight.toFixed(2)} s.`;
      document.querySelector('#physics-metrics').textContent =
        `Thời gian: ${t.toFixed(2)} s · Độ cao: ${Math.max(0, speed * Math.sin(angle) * t - 0.5 * gravity * t * t).toFixed(2)} m`;
    }
  }
  function tick(now) {
    if (!playing) return;
    if (last) elapsed += Math.min((now - last) / 1000, 0.05);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => {
    playing = !playing;
    stage.dataset.running = 'true';
    play.textContent = playing ? 'Tạm dừng' : 'Tiếp tục';
    last = undefined;
    labels();
    draw();
    if (playing) frame = requestAnimationFrame(tick);
    else cancelAnimationFrame(frame);
  });
  document.querySelector('#simulation-reset').addEventListener('click', () => {
    playing = false;
    elapsed = 0;
    last = undefined;
    cancelAnimationFrame(frame);
    play.textContent = 'Chạy thí nghiệm';
    if (stage.dataset.running === 'true') draw();
  });
  parameters.forEach((input) =>
    input.addEventListener('input', () => {
      input.nextElementSibling.querySelector('output').textContent = input.value;
      if (stage.dataset.running === 'true') draw();
    }),
  );
  select.addEventListener('change', () => {
    elapsed = 0;
    labels();
    if (stage.dataset.running === 'true') draw();
  });
  document.querySelector('#lab-edit').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.querySelector('#lab-edit-input');
    const value = input.value.trim();
    if (!value) return;
    saveStorage('corelab-problem', value);
    document.querySelector('#lab-question').textContent = value;
    input.value = '';
    toast('Đã cập nhật đề bài. Chọn loại thí nghiệm và điều chỉnh thông số để thực hành.');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) {
      playing = false;
      cancelAnimationFrame(frame);
      play.textContent = 'Tiếp tục';
      last = undefined;
    }
  });
}

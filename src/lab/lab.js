// The Virtual Lab workspace: seven steps around one experiment scene.
import { diagram } from './diagrams.js';
import { done, lessonById, lessons, number, STEPS } from './lessons.js';
import { LOOPS } from './models.js';
import { auth, supabase } from '../lib/supabase.js';
import { setText, subHtml, subSvg } from '../lib/subscript.js';
import { toast } from '../ui/toast.js';

const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'html')
      node.innerHTML = value.startsWith('<svg') ? value : subHtml(value); // Only used with strings written in lessons.js.
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'text') setText(node, value);
    else node.setAttribute(key, value === true && !key.startsWith('data-') ? '' : value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
};
const button = (label, onclick, props = {}) =>
  el('button', { type: 'button', class: 'button', onclick, html: label, ...props });
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stacked = matchMedia('(max-width: 899px)');
const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Private mode: the worksheet still works until the page closes. */
  }
};

export async function initLab() {
  const root = document.querySelector('#lab');
  if (!root) return;
  const lesson = lessonById(new URLSearchParams(location.search).get('bai')) || lessons.at(-1);
  const get = (name) => root.querySelector(`[data-lab="${name}"]`);
  const panel = get('panel');
  const host = get('stage');
  const live = get('live');
  const saveKey = `corelab-phieu-${lesson.id}`;
  const saved = read(saveKey);
  const sheet = {
    guess: saved.guess ?? null,
    rows: (Array.isArray(saved.rows) ? saved.rows : [])
      .filter((row) => !lesson.fits || lesson.fits(row))
      .map((row) => ({ ...lesson.defaults, ...row })),
    // Kept as text, because the order of the answers may change.
    conclusion: lesson.conclude.options.includes(saved.conclusion) ? saved.conclusion : null,
    notes: saved.notes || '',
    checked: Boolean(saved.checked),
  };
  const persist = () => write(saveKey, sheet);
  /** Runs with numbers in them; a run that was only watched has none. */
  const measured = () => sheet.rows.filter((row) => !row.observed);
  const enough = () => (lesson.conclude.enough || ((rows) => rows.length >= 2))(measured());

  let step = 0;
  let state = { ...lesson.initial };
  let built = 0; // assembly stage reached in step 3
  let film = null; // { state, fps, frames, at, marks }
  let playing = 0;
  let releases = Math.random();
  let scene = null;
  let flat = false;

  document.title = `${lesson.name} | Phòng thí nghiệm ảo CoreLab`;
  get('number').textContent = lesson.no;
  get('title').textContent = lesson.title;
  get('meta').textContent = `Lý thuyết: SGK Vật lí 10 · ${lesson.book} · ${lesson.pages}`;
  get('sheet-name').textContent = `${lesson.sheet}. ${lesson.name}`;
  get('model').textContent = lesson.model;
  const picker = get('picker');
  for (const item of lessons)
    picker.append(el('option', { value: item.id, selected: item === lesson, text: `${item.no}. ${item.name}` }));
  picker.addEventListener('change', () => location.assign(`./simulation.html?bai=${picker.value}`));

  const say = (message) => {
    live.textContent = '';
    requestAnimationFrame(() => (live.textContent = message));
  };

  // ---- Scene -------------------------------------------------------------------------------
  const sketch = get('sketch');
  const drawSketch = () => {
    if (flat) sketch.innerHTML = diagram(lesson.id, state, scene && { length: scene.rig.length?.() });
  };
  function show(instant = false) {
    scene?.set(state, instant || reduced.matches);
    drawSketch();
  }
  function change(patch, { rerender = true, instant = false } = {}) {
    state = { ...state, ...patch };
    for (const spec of lesson.controls)
      if (typeof spec.max === 'function') state[spec.key] = Math.min(state[spec.key], spec.max(state));
    show(instant);
    if (rerender) render(false);
    else refreshStatus();
  }
  function setFlat(value) {
    flat = value || !scene;
    root.dataset.flat = String(flat);
    get('mode').setAttribute('aria-pressed', String(flat));
    drawSketch();
  }
  get('mode').addEventListener('click', () => setFlat(!flat));

  /** The highest value of a control; some depend on what hangs on the other side. */
  const top = (spec) => (typeof spec.max === 'function' ? spec.max(state) : spec.max);

  // ---- Steps -------------------------------------------------------------------------------
  const rail = get('steps');
  STEPS.forEach((name, i) =>
    rail.append(
      el(
        'li',
        {},
        el('button', { type: 'button', onclick: () => go(i) }, el('b', { text: i + 1 }), el('span', { text: name })),
      ),
    ),
  );
  const complete = () => [
    step > 0 || sheet.guess !== null,
    sheet.guess !== null,
    built >= lesson.assembly.length || sheet.rows.length > 0,
    sheet.rows.length > 0 || Boolean(film),
    done(lesson, sheet.rows).every(Boolean),
    sheet.checked,
    sheet.conclusion !== null && enough(),
  ];
  function updateRail() {
    const status = complete();
    [...rail.children].forEach((li, i) => {
      const b = li.firstChild;
      if (i === step) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      li.dataset.done = String(status[i]);
      b.setAttribute('aria-label', `${i + 1} ${STEPS[i]}${status[i] ? ', đã xong' : ''}`);
    });
    rail.style.setProperty('--at', step);
    const current = rail.children[step];
    rail.scrollTo({
      left: current.offsetLeft - rail.clientWidth / 2 + current.offsetWidth / 2,
      behavior: reduced.matches ? 'auto' : 'smooth',
    });
  }
  function go(next, focus = true) {
    cancelAnimationFrame(playing);
    step = Math.max(0, Math.min(6, next));
    if (step >= 3 && built < lesson.assembly.length) built = lesson.assembly.length;
    if (step === 2 && built >= lesson.assembly.length && !sheet.rows.length) built = 0;
    if (step !== 4 && film) {
      state = { ...film.state };
      if (step === 3) state = { ...film.state, ...pick(lesson.initial, ['mark', 'distance', 'x1', 'x2']) };
    }
    delete state.calibrate;
    host.dataset.grips = String(step === 3);
    if (step === 2) state = { ...lesson.initial };
    scene?.assemble(step === 2 ? built - 1 : 99);
    scene?.view(step === 4 && !lesson.video ? 'near' : 'angle');
    show();
    render(focus);
    history.replaceState(null, '', `?bai=${lesson.id}#buoc-${step + 1}`);
  }
  const pick = (object, keys) => Object.fromEntries(keys.filter((k) => k in object).map((k) => [k, object[k]]));

  /** Moves focus to a new step. On phones the panel is part of the page, so the page scrolls to it as well. */
  function reveal(heading) {
    heading.focus({ preventScroll: true });
    if (stacked.matches) heading.scrollIntoView({ block: 'start' });
  }
  function render(focus = true) {
    updateRail();
    const heading = el('h2', { tabindex: '-1' }, el('small', { text: `Bước ${step + 1}` }), STEPS[step]);
    const active = document.activeElement?.dataset?.key;
    panel.replaceChildren(heading, ...views[step]().filter(Boolean));
    refreshStatus();
    if (focus) {
      reveal(heading);
      panel.scrollTop = 0;
      if (!reduced.matches)
        panel.animate({ opacity: [0, 1], translate: ['1.2rem 0', '0 0'] }, { duration: 280, easing: 'ease-out' });
    } else if (active) panel.querySelector(`[data-key="${active}"]`)?.focus({ preventScroll: true });
  }
  const next = (label, props) =>
    el(
      'div',
      { class: 'lab-next' },
      button(label, () => go(step + 1), props),
    );

  const views = [
    // 1. Tìm hiểu
    () => [
      el('p', { class: 'lab-question', text: lesson.question }),
      el('p', { class: 'lab-source', text: lesson.source }),
      el('h3', { text: 'Lý thuyết cần biết' }),
      ...lesson.theory.map((html) => el('p', { html })),
      el('h3', { text: 'Dụng cụ thí nghiệm' }),
      el(
        'ul',
        { class: 'dots' },
        lesson.equipment.map((text) => el('li', { text })),
      ),
      next('Đưa ra dự đoán'),
    ],
    // 2. Dự đoán
    () => [
      el('p', { class: 'lab-question small', text: lesson.predict.ask }),
      el(
        'fieldset',
        { class: 'lab-options' },
        el('legend', { class: 'sr-only', text: 'Dự đoán của bạn' }),
        lesson.predict.options.map((text, i) =>
          el(
            'label',
            {},
            el('input', {
              type: 'radio',
              name: 'guess',
              'data-key': 'guess-' + i,
              checked: sheet.guess === i,
              onchange: () => {
                sheet.guess = i;
                persist();
                render(false);
              },
            }),
            el('span', { text }),
          ),
        ),
      ),
      el('p', {
        class: 'lab-hint',
        text:
          sheet.guess === null
            ? 'Chọn theo suy nghĩ của bạn. Đúng hay sai sẽ do số đo trả lời, chưa cần tra sách.'
            : 'Đã ghi dự đoán vào phiếu. Bạn sẽ đối chiếu lại ở bước Kết luận.',
      }),
      next(
        sheet.guess === null ? 'Để sau, lắp thí nghiệm' : 'Lắp thí nghiệm',
        sheet.guess === null ? { class: 'button button-quiet' } : {},
      ),
    ],
    // 3. Lắp đặt
    () => {
      const total = lesson.assembly.length;
      const extra = built >= total && lesson.calibration ? calibration() : [];
      return [
        el('p', {
          class: 'lab-hint',
          text: built < total ? 'Bấm từng món để đặt vào hình.' : 'Đã lắp xong. Hãy xoay hình để xem kĩ các chi tiết.',
        }),
        el(
          'ol',
          { class: 'lab-build' },
          lesson.assembly.map(([title, detail], i) =>
            el(
              'li',
              { 'data-state': i < built ? 'done' : i === built ? 'now' : 'later' },
              el('b', { text: title }),
              i <= built ? el('p', { text: detail }) : null,
            ),
          ),
        ),
        built < total
          ? el(
              'div',
              { class: 'lab-next' },
              button(lesson.assembly[built][0], () => {
                built++;
                scene?.assemble(built - 1);
                say(`Đã xong: ${lesson.assembly[built - 1][0]}.`);
                render(false);
                panel.querySelector('.lab-next .button')?.focus({ preventScroll: true });
              }),
              button(
                'Lắp nhanh',
                () => {
                  built = total;
                  scene?.assemble(99);
                  render(false);
                },
                { class: 'button button-quiet' },
              ),
            )
          : null,
        ...extra,
        built >= total ? next('Tiến hành thí nghiệm') : null,
      ];
    },
    // 4. Tiến hành
    () => [
      el('p', { text: lesson.run }),
      ...lesson.controls.filter((c) => !c.when || c.when(state)).map(control),
      el('p', { class: 'lab-status', 'data-lab': 'status', role: 'status' }),
      plan(),
      el('div', { class: 'lab-next' }, lesson.video ? button(lesson.action, run) : button('Sang bước đo', () => go(4))),
    ],
    // 5. Đo đạc
    () => {
      if (lesson.ready && !lesson.ready(state))
        return [
          el('p', { class: 'lab-warning', text: lesson.notReady }),
          el(
            'div',
            { class: 'lab-next' },
            button('Quay lại chỉnh', () => go(3)),
          ),
        ];
      if (lesson.video && !film)
        return [
          el('p', { class: 'lab-warning', text: 'Chưa có đoạn video nào. Hãy chạy thí nghiệm trước.' }),
          el(
            'div',
            { class: 'lab-next' },
            button('Tới bước Tiến hành', () => go(3)),
          ),
        ];
      return measure();
    },
    // 6. Phân tích
    () => {
      if (!measured().length)
        return [
          el('p', { class: 'lab-warning', text: 'Phiếu chưa có số liệu. Đo ít nhất một lượt rồi quay lại đây.' }),
          el(
            'div',
            { class: 'lab-next' },
            button('Tới bước Tiến hành', () => go(3)),
          ),
        ];
      return [
        ...selfCheck(),
        el('h3', { text: 'Đồ thị' }),
        chart(),
        el('p', {
          class: 'lab-reading',
          text: sheet.checked
            ? lesson.analyse(measured())
            : 'Tính xong phép tính ở trên, CoreLab sẽ điền các cột còn lại và nhận xét số liệu của bạn.',
        }),
        next('Viết kết luận'),
      ];
    },
    // 7. Kết luận
    () => conclusion(),
  ];

  function refreshStatus() {
    const node = panel.querySelector('[data-lab="status"]');
    if (!node) return;
    const status = lesson.status?.(state);
    node.hidden = !status;
    if (!status) return;
    if (node.textContent !== status.text) setText(node, status.text);
    node.dataset.good = String(Boolean(status.good));
  }

  function control(spec) {
    const value = state[spec.key];
    const label = el('span', { class: 'control-label', html: spec.label });
    const id = 'control-' + spec.key;
    const update = (v, options) => {
      if (film) film = null;
      change({ [spec.key]: v, ...pick(lesson.initial, ['mark', 'distance', 'x1', 'x2']) }, options);
    };
    if (spec.type === 'nuts') {
      const by = spec.step || 1;
      return el(
        'div',
        { class: 'control nuts', role: 'group', 'aria-labelledby': id },
        el('span', { class: 'control-label', id, html: spec.label }),
        el(
          'div',
          { class: 'stepper' },
          button('−', () => update(value - by), {
            class: 'step-button',
            'aria-label': `Bớt ${by} đai ốc`,
            disabled: value <= spec.min,
            'data-key': spec.key + '-less',
          }),
          el('output', { text: value }),
          button('+', () => update(value + by), {
            class: 'step-button',
            'aria-label': `Thêm ${by} đai ốc`,
            disabled: value >= spec.max,
            'data-key': spec.key + '-more',
          }),
          el(
            'span',
            { class: 'nut-row', 'aria-hidden': 'true' },
            Array.from({ length: spec.max }, (_, i) => el('i', { 'data-on': i < value })),
          ),
        ),
      );
    }
    if (spec.type === 'choice')
      return el(
        'fieldset',
        { class: 'control choice' },
        el('legend', { class: 'control-label', html: spec.label }),
        el(
          'div',
          { class: 'choices' },
          spec.options.map(([v, text], i) =>
            el(
              'label',
              {},
              el('input', {
                type: 'radio',
                name: spec.key,
                checked: v === value,
                'data-key': spec.key + i,
                onchange: () => update(v),
              }),
              el('span', { text }),
            ),
          ),
        ),
      );
    const max = top(spec);
    const output = el('output', { for: id, text: spec.hideValue ? '' : `${number(value, spec.digits)} ${spec.unit}` });
    const input = el('input', {
      type: 'range',
      id,
      min: spec.min,
      max,
      step: spec.step,
      value,
      'data-key': spec.key,
      'aria-valuetext': spec.hideValue ? undefined : `${number(value, spec.digits)} ${spec.unit}`,
      oninput: (event) => {
        const v = Number(event.target.value);
        if (!spec.hideValue) {
          output.textContent = `${number(v, spec.digits)} ${spec.unit}`;
          event.target.setAttribute('aria-valuetext', output.textContent);
        }
        update(v, { rerender: false });
      },
    });
    return el(
      'div',
      { class: 'control slide' },
      el('label', { for: id }, label, output),
      el('div', { class: 'ruler-input ruler-steps' }, input, scale(spec, max)),
      spec.ends
        ? el(
            'div',
            { class: 'ends', 'aria-hidden': 'true' },
            spec.ends.map((text) => el('span', { text })),
          )
        : null,
    );
  }

  /** One mark for each stop of the slider, with a number at the main ones. */
  function scale(spec, max) {
    const count = Math.round((max - spec.min) / spec.step);
    const marks = Array.from({ length: count + 1 }, (_, i) => {
      const value = spec.min + i * spec.step;
      const main = Math.abs(value / spec.major - Math.round(value / spec.major)) < 1e-6;
      const label = main ? (spec.tick ? spec.tick(value) : number(value, 0)) : '';
      return `<i style="left:${(100 * i) / count}%"${main ? ' class="main"' : ''}>${label}</i>`;
    });
    return el('div', { class: 'ruler-marks', 'aria-hidden': 'true', html: marks.join('') });
  }

  function plan() {
    const status = done(lesson, sheet.rows);
    return el(
      'div',
      { class: 'lab-plan' },
      el('h3', { text: 'Các lượt trong sổ tay' }),
      el(
        'ul',
        {},
        lesson.plan.map((item, i) =>
          el(
            'li',
            { 'data-done': status[i] },
            button(
              item.label,
              () => {
                film = null;
                change({ ...pick(lesson.initial, ['mark', 'distance', 'x1', 'x2']), ...item.set });
              },
              {
                class: 'plan-button',
                'aria-label': `${item.label.replace(/<[^>]+>/g, '')}${status[i] ? ', đã đo' : ', chưa đo'}`,
                'data-key': 'plan' + i,
              },
            ),
          ),
        ),
      ),
    );
  }

  // ---- Slow-motion video -------------------------------------------------------------------
  let fps = 240;
  function filmFrame(index) {
    film.at = Math.max(0, Math.min(film.frames, index));
    state = { ...film.state, ...lesson.video.frame(film.state, film.at / film.fps) };
    show(true);
  }
  function run() {
    // Steps of the golden ratio: no two releases in a row are alike.
    releases = (releases + 0.618) % 1;
    const base = { ...state, ...pick(lesson.initial, ['mark', 'distance', 'x1', 'x2']), vary: 2 * releases - 1 };
    const seconds = lesson.video.seconds(base);
    film = { state: base, fps, frames: Math.floor(seconds * fps), at: 0, marks: {} };
    const finish = () => {
      filmFrame(film.frames);
      say('Đã quay xong video.');
      film.at = 0;
      go(4);
      filmFrame(0);
    };
    if (reduced.matches) return finish();
    const slow = 2.4; // Shown slower than real time, as slow-motion video would be.
    const started = performance.now();
    cancelAnimationFrame(playing);
    panel.querySelectorAll('button, input').forEach((node) => (node.disabled = true));
    const tick = (now) => {
      const t = (now - started) / 1000 / slow;
      if (t >= seconds) {
        panel.querySelectorAll('button, input').forEach((node) => (node.disabled = false));
        return finish();
      }
      filmFrame(Math.max(0, Math.round(t * fps)));
      playing = requestAnimationFrame(tick);
    };
    playing = requestAnimationFrame(tick);
  }

  function measure() {
    const readings = {};
    const nodes = [];
    const reads = lesson.reads || [];
    // A run that cannot be timed is only watched: no frames to mark, one question to answer.
    const watched = film && lesson.measurable && !lesson.measurable(film.state) ? lesson.observe : null;
    const marks = watched ? [] : lesson.video?.marks;
    const problems = el('p', { class: 'lab-status', role: 'status', hidden: true });
    const complain = (message, target) => {
      problems.hidden = false;
      problems.dataset.good = 'false';
      problems.textContent = message;
      target?.focus();
    };
    if (lesson.video) {
      const readout = el('p', { class: 'film-readout' });
      const range = el('input', {
        type: 'range',
        min: 0,
        max: film.frames,
        step: 1,
        value: film.at,
        'aria-label': 'Khung hình',
        'data-key': 'film',
      });
      const counter = el('output', { class: 'film-count' });
      const list = el('ol', { class: 'film-marks' });
      const update = (index) => {
        filmFrame(index);
        range.value = film.at;
        counter.innerHTML = `khung hình <b>${film.at}</b> / ${film.frames}`;
        range.setAttribute(
          'aria-valuetext',
          `Khung hình ${film.at}. ${lesson.video.readout(film.state, film.at / film.fps)}`,
        );
        readout.textContent = lesson.video.readout(film.state, film.at / film.fps);
      };
      const drawMarks = () => {
        const nextMark = marks.find((m) => film.marks[m.key] === undefined);
        list.replaceChildren(
          ...marks.map((mark) => {
            const value = film.marks[mark.key];
            return el(
              'li',
              { 'data-done': value !== undefined },
              el('span', { text: mark.label }),
              button(
                value === undefined ? 'Đánh dấu' : `Hình ${value}`,
                () => {
                  if (!mark.test(film.state, film.at / film.fps))
                    return complain(typeof mark.hint === 'function' ? mark.hint(film.state) : mark.hint, range);
                  film.marks[mark.key] = film.at;
                  problems.hidden = true;
                  say(`Đã đánh dấu khung hình ${film.at}.`);
                  drawMarks();
                },
                { class: mark === nextMark ? 'button button-small' : 'button button-small button-quiet' },
              ),
            );
          }),
        );
      };
      range.addEventListener('input', () => update(Number(range.value)));
      const nudge = (by, label, text) =>
        button(text, () => update(film.at + by), { class: 'step-button', 'aria-label': label });
      nodes.push(
        el('p', {
          text: watched
            ? 'Xe 2 không đi theo vòng tròn nên không có vòng nào để đo. Xem lại video và ghi điều bạn thấy.'
            : 'Tua từng khung hình và đánh dấu đúng thời điểm, như khi xem video quay chậm trên điện thoại.',
        }),
        el(
          'div',
          { class: 'film' },
          readout,
          range,
          el(
            'div',
            { class: 'film-buttons' },
            nudge(-10, 'Lùi 10 khung hình', '−10'),
            nudge(-1, 'Lùi 1 khung hình', '−1'),
            counter,
            nudge(1, 'Tới 1 khung hình', '+1'),
            nudge(10, 'Tới 10 khung hình', '+10'),
          ),
        ),
        list,
      );
      drawMarks();
      update(film.at);
    }
    const target = film ? film.state : state;
    const picks = watched?.options.map((text, i) => el('input', { type: 'radio', name: 'observe', value: i }));
    if (watched)
      nodes.push(
        el('p', { class: 'lab-question small', text: watched.ask }),
        el(
          'fieldset',
          { class: 'lab-options' },
          el('legend', { class: 'sr-only', text: 'Điều quan sát được' }),
          watched.options.map((text, i) => el('label', {}, picks[i], el('span', { text }))),
        ),
      );
    for (const spec of reads) nodes.push(magnifier(spec, spec.actual(target), readings));
    nodes.push(
      problems,
      el(
        'div',
        { class: 'lab-next' },
        button('Ghi vào phiếu', () => {
          if (lesson.video) {
            const missing = marks.find((m) => film.marks[m.key] === undefined);
            if (missing) return complain(`Còn thiếu: ${missing.label.toLocaleLowerCase('vi')}.`);
            const order = marks.map((m) => film.marks[m.key]);
            if (order.some((v, i) => i && v <= order[i - 1]))
              return complain('Khung hình sau phải nằm sau khung hình trước. Hãy đánh dấu lại.');
          }
          if (watched) {
            const choice = picks.findIndex((input) => input.checked);
            if (choice < 0) return complain('Hãy chọn điều bạn quan sát được.', picks[0]);
            if (choice !== watched.answer) return complain(watched.hint, picks[choice]);
          }
          for (const spec of reads) {
            const actual = spec.actual(target);
            const reading = readings[spec.key];
            if (Math.abs(reading.value - actual) > spec.tolerance) {
              const off = spec.degrees
                ? 'Số đọc chưa khớp vạch.'
                : `Số đọc chưa khớp vạch. Đặt mắt ngang tầm và nhìn vuông góc: vạch chỉ nằm ${reading.value > actual ? 'về phía số nhỏ hơn' : 'về phía số lớn hơn'}.`;
              return complain(off, reading.input);
            }
          }
          const values = Object.fromEntries(Object.entries(readings).map(([k, r]) => [k, r.value]));
          const row = (watched || lesson).record(target, { ...values, ...film?.marks, fps: film?.fps });
          if (lesson.single) sheet.rows = sheet.rows.filter((r) => r[lesson.single] !== row[lesson.single]);
          else if (sheet.rows.length >= 12) return complain('Phiếu đã đủ 12 lượt. Xóa bớt một lượt rồi ghi tiếp.');
          sheet.rows.push(row);
          if (lesson.single) sheet.rows.sort((a, b) => a[lesson.single] - b[lesson.single]);
          persist();
          drawTable(sheet.rows.indexOf(row));
          film = null;
          afterRecord();
        }),
      ),
    );
    return nodes;
  }
  function afterRecord() {
    const status = done(lesson, sheet.rows);
    const remaining = lesson.plan[status.indexOf(false)];
    updateRail();
    say('Đã ghi một lượt đo vào phiếu.');
    panel.replaceChildren(
      el('h2', { tabindex: '-1' }, el('small', { text: 'Bước 5' }), 'Đo đạc'),
      el('p', {
        class: 'lab-status',
        'data-good': 'true',
        text: `Đã ghi lượt ${sheet.rows.length} vào ${lesson.sheet}.`,
      }),
      remaining
        ? el('p', { html: `Lượt tiếp theo trong sổ tay: <b>${remaining.label}</b>.` })
        : el('p', { text: 'Bạn đã đo đủ các lượt trong sổ tay.' }),
      plan(),
      el(
        'div',
        { class: 'lab-next' },
        remaining
          ? button('Làm lượt tiếp theo', () => {
              state = { ...state, ...pick(lesson.initial, ['mark', 'distance', 'x1', 'x2', 'd2']), ...remaining.set };
              go(3);
            })
          : button('Phân tích số liệu', () => go(5)),
        remaining ? button('Phân tích ngay', () => go(5), { class: 'button button-quiet' }) : null,
      ),
    );
    reveal(panel.querySelector('h2'));
  }

  /** A magnified stretch of ruler. The student moves the red reading line onto the pointer. */
  function magnifier(spec, actual, readings) {
    const range = spec.degrees ? 24 : 1.6; // Units visible across the glass
    const width = 320;
    const height = 118;
    const scale = width / range;
    const offset = spec.degrees ? 3.4 : 0.23; // The pointer sits off-centre so its position gives nothing away.
    const from = Math.max(0, actual - range / 2 + offset);
    let start = Math.round((from + range * 0.12) / spec.step) * spec.step;
    const x = (v) => (v - from) * scale;
    const tick = spec.degrees ? 1 : 0.1;
    let marks = '';
    for (let i = Math.ceil(from / tick); i * tick <= from + range; i++) {
      const v = i * tick;
      const major = i % 10 === 0;
      const middle = i % 5 === 0;
      marks += `<path d="M${x(v)} 0V${major ? 44 : middle ? 34 : 22}" stroke="#14284b" stroke-width="${major ? 2.5 : 1.4}"/>`;
      if (major || (spec.degrees && middle))
        marks += `<text x="${x(v)}" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="#14284b">${spec.degrees ? i : v.toFixed(0)}</text>`;
      else if (middle)
        marks += `<text x="${x(v)}" y="54" text-anchor="middle" font-size="12" font-weight="600" fill="#3b4b69">${number(v, 1)}</text>`;
    }
    const glass = el('div', {
      class: 'glass',
      html: `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true"><rect width="${width}" height="${height}" fill="#fffdf6"/>${marks}<path d="M${x(actual) - 13} ${height}L${x(actual)} 74L${x(actual) + 13} ${height}Z" fill="#14161c"/><path class="reading-line" d="M0 0V${height}" stroke="#c8380f" stroke-width="2"/></svg>`,
    });
    const output = el('output', {});
    const input = el('input', {
      type: 'range',
      min: Math.ceil(from / spec.step) * spec.step,
      max: from + range,
      step: spec.step,
      value: start,
      'aria-label': spec.label.replace(/<[^>]+>/g, ''),
      'data-key': 'read-' + spec.key,
    });
    const set = (v) => {
      const value = Math.round(v / spec.step) * spec.step;
      readings[spec.key] = { value: Number(value.toFixed(3)), input };
      input.value = value;
      glass.querySelector('.reading-line').setAttribute('transform', `translate(${x(value)} 0)`);
      const shown = `${number(value, spec.decimals)}${spec.degrees ? '' : ' '}${spec.unit}`;
      output.textContent = shown;
      // Screen-reader users get the pointer position in words, so the task does not depend on sight.
      input.setAttribute('aria-valuetext', `${shown}. Đầu kim ở ${number(actual, spec.decimals)}`);
    };
    input.addEventListener('input', () => set(Number(input.value)));
    const drag = (event) => {
      if (event.type === 'pointermove' && !event.buttons) return;
      const box = glass.getBoundingClientRect();
      set(from + ((event.clientX - box.left) / box.width) * range);
    };
    glass.addEventListener('pointerdown', (event) => {
      glass.setPointerCapture(event.pointerId);
      drag(event);
    });
    glass.addEventListener('pointermove', drag);
    set(start);
    return el(
      'div',
      { class: 'reading' },
      el('p', { class: 'control-label', html: spec.label }),
      glass,
      el(
        'div',
        { class: 'reading-row' },
        button('−', () => set(readings[spec.key].value - spec.step), {
          class: 'step-button',
          'aria-label': 'Đọc số nhỏ hơn',
        }),
        output,
        button('+', () => set(readings[spec.key].value + spec.step), {
          class: 'step-button',
          'aria-label': 'Đọc số lớn hơn',
        }),
      ),
      input,
    );
  }

  function calibration() {
    const values = LOOPS.map(({ a, b }) => [a, b]);
    const show2 = (band, nuts) => {
      state = { ...state, calibrate: { band, nuts } };
      scene?.assemble(3);
      show();
      say(`Vòng ${band + 1} treo ${nuts} đai ốc, đọc được ${number(values[band][nuts === 2 ? 0 : 1])} cm.`);
    };
    return [
      el('h3', { text: 'Lấy chuẩn hai vòng thun' }),
      el('p', { text: 'Bấm một ô để treo vòng đó vào điểm C và xem chiều dài đọc được.' }),
      el(
        'table',
        { class: 'mini-table' },
        el(
          'thead',
          {},
          el(
            'tr',
            {},
            el('th', { scope: 'col', text: 'Bảng 2a' }),
            el('th', { scope: 'col', text: 'a, 2 đai ốc' }),
            el('th', { scope: 'col', text: 'b, 8 đai ốc' }),
          ),
        ),
        el(
          'tbody',
          {},
          values.map((pair, band) =>
            el(
              'tr',
              {},
              el('th', { scope: 'row', text: `Vòng ${band + 1}` }),
              pair.map((v, i) =>
                el(
                  'td',
                  {},
                  button(`${number(v)} cm`, () => show2(band, i ? 8 : 2), {
                    class: 'cell-button',
                    'aria-label': `Vòng ${band + 1}, treo ${i ? 8 : 2} đai ốc: ${number(v)} cm`,
                  }),
                ),
              ),
            ),
          ),
        ),
      ),
      button(
        'Lấy chuẩn xong, gắn lại 2 đinh',
        () => {
          delete state.calibrate;
          scene?.assemble(99);
          show();
          say('Đã gắn lại hai đinh và hai vòng thun.');
        },
        { class: 'button button-quiet' },
      ),
    ];
  }

  // ---- Analysis ----------------------------------------------------------------------------
  function selfCheck() {
    const { check } = lesson;
    const row = check.pick ? check.pick(measured()) : measured()[0];
    if (!row) return [el('p', { class: 'lab-warning', text: check.missing })];
    if (sheet.checked)
      return [
        el('p', {
          class: 'lab-status',
          'data-good': 'true',
          text: 'Bạn đã tự tính một dòng. CoreLab điền giúp các ô còn lại trong phiếu.',
        }),
      ];
    const value = check.value(row, sheet.rows);
    const note = el('p', { class: 'lab-status', role: 'status', hidden: true });
    const input = el('input', {
      id: 'self-check',
      inputmode: 'decimal',
      autocomplete: 'off',
      placeholder: '0,00',
      'data-key': 'check',
    });
    let tries = 0;
    const form = el(
      'form',
      {
        class: 'self-check',
        onsubmit: (event) => {
          event.preventDefault();
          const typed = Number(input.value.trim().replace(',', '.'));
          note.hidden = false;
          if (!input.value.trim() || !Number.isFinite(typed)) {
            note.dataset.good = 'false';
            note.textContent = 'Hãy nhập một số, ví dụ 5,70.';
            return input.focus();
          }
          if (Math.abs(typed - value) <= Math.max(Math.abs(value) * 0.02, 0.6 * 10 ** -check.digits)) return finish();
          tries++;
          note.dataset.good = 'false';
          note.textContent =
            tries < 2
              ? 'Chưa khớp. Kiểm tra lại đơn vị và phép tính.'
              : `Kết quả là ${number(value, check.digits)} ${check.unit}. Xem lại phép tính rồi bấm Kiểm tra lần nữa.`;
          if (tries >= 2) input.value = number(value, check.digits);
          input.focus();
        },
      },
      el('label', { for: 'self-check', html: check.ask(row, sheet.rows) }),
      el(
        'div',
        { class: 'self-check-row' },
        input,
        check.unit ? el('span', { text: check.unit }) : null,
        el('button', { class: 'button', type: 'submit', text: 'Kiểm tra' }),
      ),
    );
    function finish() {
      sheet.checked = true;
      persist();
      drawTable();
      say('Đúng rồi. Các cột tính toán đã được điền.');
      render(false);
    }
    return [el('h3', { text: 'Tự tính một dòng' }), form, note];
  }

  function chart() {
    const spec = lesson.chart;
    const rows = lesson.id === 'dinh-luat-hooke' && !lesson.base(sheet.rows) ? [] : measured();
    const points = rows.map((r) => [spec.x(r, sheet.rows), spec.y(r, sheet.rows)]);
    const scale = (limit, values) => {
      // Steps of 1, 2 or 5 with at most six intervals, so every gridline is a round number.
      const top = Math.max(limit, ...values);
      const unit = 10 ** Math.floor(Math.log10(top / 6));
      const by = [1, 2, 5, 10].map((k) => k * unit).find((k) => top / k <= 6.0001);
      return { by, count: Math.ceil(top / by - 1e-9), digits: Math.max(0, -Math.floor(Math.log10(by) + 1e-9)) };
    };
    const ax = scale(
      spec.max[0],
      points.map((p) => p[0]),
    );
    const ay = scale(
      spec.max[1],
      points.map((p) => p[1]),
    );
    const mx = ax.by * ax.count;
    const my = ay.by * ay.count;
    const W = 380;
    const H = 290;
    const L = 58;
    const B = 50;
    const T = 30;
    const px = (v) => L + (v / mx) * (W - L - 16);
    const py = (v) => H - B - (v / my) * (H - B - T);
    let s = '';
    const lines = (count, path) => {
      for (let i = 0; i <= count * 2; i++) s += `<path d="${path(i / 2)}" stroke="${i % 2 ? '#e3e9f2' : '#c3d2e6'}"/>`;
    };
    lines(ax.count, (i) => `M${px(ax.by * i)} ${T}V${H - B}`);
    lines(ay.count, (i) => `M${L} ${py(ay.by * i)}H${W - 16}`);
    const label = (x, y, anchor, value, digits) =>
      `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12" font-weight="600">${number(value, digits)}</text>`;
    for (let i = 0; i <= ax.count; i++) s += label(px(ax.by * i), H - B + 20, 'middle', ax.by * i, i ? ax.digits : 0);
    for (let i = 1; i <= ay.count; i++) s += label(L - 8, py(ay.by * i) + 4, 'end', ay.by * i, ay.digits);
    const slope = spec.line(sheet.rows);
    if (Number.isFinite(slope) && rows.length) {
      const end = Math.min(mx, my / slope);
      s += `<path d="M${px(0)} ${py(0)}L${px(end)} ${py(end * slope)}" stroke="#1e5aa8" stroke-width="2"/>`;
    }
    s += `<path d="M${L} ${T - 6}V${H - B}H${W - 8}" stroke="#0b2c7d" stroke-width="2.5" fill="none"/>`;
    s += points
      .map(([x, y]) => `<circle cx="${px(x)}" cy="${py(y)}" r="6" fill="#c8380f" stroke="#fff" stroke-width="2"/>`)
      .join('');
    s += `<text x="${L - 6}" y="15" font-size="13" font-weight="800" fill="#0b2c7d">${subSvg(spec.yLabel)}</text><text x="${W - 12}" y="${H - 8}" text-anchor="end" font-size="13" font-weight="800" fill="#0b2c7d">${subSvg(spec.xLabel)}</text>`;
    return el(
      'figure',
      { class: 'lab-chart' },
      el('div', {
        html: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Đồ thị ${spec.yLabel} theo ${spec.xLabel}, ${points.length} điểm đo. Số liệu nằm trong phiếu bên dưới." fill="#3b4b69">${s}</svg>`,
      }),
      el(
        'figcaption',
        {},
        el('span', { class: 'key-dot', text: 'số đo của bạn' }),
        el('span', { class: 'key-line', text: spec.lineLabel }),
      ),
    );
  }

  function conclusion() {
    const { conclude, predict } = lesson;
    const nodes = [];
    const ready = enough();
    if (!ready)
      nodes.push(
        el('p', {
          class: 'lab-warning',
          text: conclude.missing || 'Phiếu chưa đủ số liệu. Hãy đo ít nhất hai lượt rồi mới kết luận.',
        }),
        el(
          'div',
          { class: 'lab-next' },
          button('Quay lại bước Tiến hành', () => go(3)),
        ),
      );
    else
      nodes.push(
        el('p', { class: 'lab-question small', html: conclude.ask + '…' }),
        el(
          'fieldset',
          { class: 'lab-options' },
          el('legend', { class: 'sr-only', text: 'Kết luận của bạn' }),
          conclude.options.map((text, i) =>
            el(
              'label',
              {},
              el('input', {
                type: 'radio',
                name: 'conclusion',
                checked: sheet.conclusion === text,
                'data-key': 'conclusion' + i,
                onchange: () => {
                  sheet.conclusion = text;
                  persist();
                  render(false);
                },
              }),
              el('span', { text }),
            ),
          ),
        ),
      );
    if (ready && sheet.conclusion !== null) {
      const right = sheet.conclusion === conclude.options[conclude.answer];
      nodes.push(
        el('p', {
          class: 'lab-status',
          role: 'status',
          'data-good': right,
          text: right
            ? 'Kết luận này khớp với số liệu và với bài học trong SGK.'
            : 'Kết luận này chưa khớp. Mở lại bước Phân tích và so sánh các điểm với đường kẻ.',
        }),
      );
      if (sheet.guess !== null)
        nodes.push(
          el('h3', { text: 'Đối chiếu dự đoán' }),
          el('p', {
            html: `Bạn đã đoán: <b>${predict.options[sheet.guess]}</b>. ${sheet.guess === predict.answer ? 'Dự đoán đúng.' : `Số đo cho thấy: <b>${predict.options[predict.answer]}</b>.`} ${predict.right}`,
          }),
        );
    }
    const notes = el('textarea', {
      id: 'lab-notes',
      rows: 4,
      maxlength: 1200,
      'data-key': 'notes',
      placeholder: 'Viết bằng lời của bạn, có nhắc tới ít nhất một số đo.',
    });
    notes.value = sheet.notes;
    notes.addEventListener('input', () => {
      sheet.notes = notes.value;
      persist();
    });
    const details = (title, list) =>
      el(
        'details',
        {},
        el('summary', { text: title }),
        el(
          'ul',
          { class: 'dots' },
          list.map((text) => el('li', { text })),
        ),
      );
    nodes.push(
      el('label', { class: 'field', for: 'lab-notes' }, el('span', { text: 'Nhận xét của bạn' }), notes),
      details('Nguyên nhân sai số', lesson.errors),
      el('h3', { text: 'Câu hỏi SGK' }),
      ...lesson.exercises.map(([ask, answer]) =>
        el(
          'div',
          { class: 'lab-exercise' },
          el('p', { text: ask }),
          el('details', {}, el('summary', { text: 'Xem đáp án' }), el('p', { text: answer })),
        ),
      ),
      el(
        'div',
        { class: 'lab-next' },
        button('Lưu vào tài khoản', saveOnline, { 'data-key': 'save' }),
        button('In phiếu', () => print(), { class: 'button button-quiet' }),
      ),
    );
    const following = lessons[lessons.indexOf(lesson) + 1];
    if (following)
      nodes.push(
        el(
          'p',
          { class: 'lab-following' },
          'Bài tiếp theo: ',
          el('a', {
            href: `./simulation.html?bai=${following.id}`,
            text: `Thí nghiệm ${following.no}, ${following.name}`,
          }),
        ),
      );
    return nodes;
  }
  async function saveOnline(event) {
    if (!sheet.rows.length) return toast('Phiếu chưa có số liệu để lưu.');
    const target = event.currentTarget;
    target.disabled = true;
    try {
      const user = await auth.user();
      if (!user) {
        toast('Phiếu đang được lưu trên trình duyệt này. Đăng nhập để lưu vào tài khoản.', {
          href: `./login.html?next=${encodeURIComponent('simulation.html?bai=' + lesson.id)}`,
          label: 'Đăng nhập',
        });
        return;
      }
      const summary = [
        `${lesson.sheet}, ${sheet.rows.length} lượt đo.`,
        sheet.checked && measured().length ? lesson.analyse(measured()) : '',
        sheet.notes,
      ]
        .filter(Boolean)
        .join('\n')
        .slice(0, 2000);
      const { error } = await supabase
        .from('lab_sessions')
        .insert({ user_id: user.id, title: `Thí nghiệm ${lesson.no}: ${lesson.name}`, prompt: summary });
      if (error) throw error;
      toast('Đã lưu vào mục Phiếu đã lưu của tài khoản.', { href: './history.html', label: 'Mở mục này' });
    } catch {
      toast('Chưa lưu được vào tài khoản. Phiếu vẫn còn trên trình duyệt này.');
    } finally {
      target.disabled = false;
    }
  }

  // ---- Worksheet ---------------------------------------------------------------------------
  const table = get('table');
  function cellValue(column, row) {
    if (row.observed && column.digits !== undefined) return '–';
    const value = column.get(row, sheet.rows);
    return column.digits === undefined ? value : number(value, column.digits);
  }
  function drawTable(fresh = -1) {
    const head = el(
      'thead',
      {},
      el(
        'tr',
        {},
        el('th', { scope: 'col', text: 'Lần' }),
        lesson.columns.map((c) => el('th', { scope: 'col', html: c.label })),
        el('th', { scope: 'col' }, el('span', { class: 'sr-only', text: 'Xóa' })),
      ),
    );
    const blanks = Math.max(0, lesson.plan.length - sheet.rows.length);
    const body = el(
      'tbody',
      {},
      sheet.rows.map((row, i) =>
        el(
          'tr',
          { class: i === fresh ? 'fresh' : undefined },
          el('th', { scope: 'row', text: i + 1 }),
          lesson.columns.map((c) =>
            el('td', {
              class: c.measured ? 'measured' : undefined,
              text: c.calc && !sheet.checked && !row.observed ? '…' : cellValue(c, row) || '…',
            }),
          ),
          el(
            'td',
            {},
            button(
              'Xóa',
              () => {
                sheet.rows.splice(i, 1);
                if (!sheet.rows.length) sheet.checked = false;
                persist();
                drawTable();
                render(false);
                say(`Đã xóa lượt ${i + 1}.`);
              },
              { class: 'row-delete', 'aria-label': `Xóa lượt ${i + 1}` },
            ),
          ),
        ),
      ),
      Array.from({ length: blanks }, (_, i) =>
        el(
          'tr',
          { class: 'blank' },
          el('th', { scope: 'row', text: sheet.rows.length + i + 1 }),
          lesson.columns.map(() => el('td')),
          el('td'),
        ),
      ),
    );
    table.replaceChildren(el('caption', { class: 'sr-only', text: `${lesson.sheet}. ${lesson.name}` }), head, body);
    get('empty').hidden = sheet.rows.length > 0;
    get('csv').disabled = get('clear').disabled = !sheet.rows.length;
  }
  get('csv').addEventListener('click', () => {
    const quote = (v) => (/[",\n]/.test(v) ? `"${v}"` : v);
    const csv = [
      ['run', ...lesson.csv, 'source'].join(','),
      ...sheet.rows.map((row, i) =>
        [
          i + 1,
          ...lesson.columns.map((c) => {
            if (row.observed && c.digits !== undefined) return '';
            const v = c.get(row, sheet.rows);
            return typeof v === 'number' ? Number(v.toPrecision(8)) : quote(String(v));
          }),
          'mo phong',
        ].join(','),
      ),
    ].join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const link = el('a', { href: url, download: `corelab-${lesson.id}.csv` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  const dialog = get('confirm');
  get('clear').addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'yes') return;
    Object.assign(sheet, { guess: null, rows: [], conclusion: null, notes: '', checked: false });
    persist();
    built = 0;
    film = null;
    state = { ...lesson.initial };
    drawTable();
    go(0);
    toast('Đã làm mới phiếu.');
  });

  drawTable();
  setFlat(true);
  const start = /^#buoc-([1-7])$/.exec(location.hash);
  if (sheet.rows.length) built = lesson.assembly.length;
  go(start ? Number(start[1]) - 1 : 0, false);

  // ---- 3D scene arrives after the page is already usable -----------------------------------
  const { createLabScene } = await import('./scene.js');
  scene = await createLabScene(host, lesson.id, {
    initial: state,
    onGrip(patch) {
      if (step !== 3) return;
      const limited = {};
      for (const [key, value] of Object.entries(patch)) {
        const spec = lesson.controls.find((c) => c.key === key);
        if (!spec) continue;
        const v = Math.round(Math.max(spec.min, Math.min(top(spec), value)) / spec.step) * spec.step;
        if (Math.abs(v - state[key]) > 1e-6) limited[key] = Number(v.toFixed(3));
      }
      if (!Object.keys(limited).length) return;
      change(limited, { rerender: false });
      for (const [key, value] of Object.entries(limited)) {
        const input = panel.querySelector(`input[type=range][data-key="${key}"]`);
        if (!input) continue;
        input.value = value;
        const output = input.closest('.control').querySelector('output');
        const spec = lesson.controls.find((c) => c.key === key);
        if (!spec.hideValue) output.textContent = `${number(value, spec.digits)} ${spec.unit}`;
      }
    },
  });
  if (!scene) {
    root.dataset.webgl = 'false';
    return;
  }
  root.dataset.webgl = 'true';
  setFlat(false);
  scene.assemble(step === 2 ? built - 1 : 99, true);
  scene.view(step === 4 && !lesson.video ? 'near' : 'angle', true);
  show(true);
  const views3d = get('views');
  views3d.addEventListener('click', (event) => {
    const name = event.target.closest('[data-view]')?.dataset.view;
    if (name) scene.view(name);
  });
  get('labels').addEventListener('click', (event) => {
    const on = event.currentTarget.getAttribute('aria-pressed') !== 'true';
    event.currentTarget.setAttribute('aria-pressed', String(on));
    host.dataset.labels = String(on);
  });
  if (import.meta.env.DEV)
    window.corelab = {
      scene,
      get state() {
        return state;
      },
      get film() {
        return film;
      },
      sheet,
      go,
    };
}

// Flat drawings in the handbook's style, driven by the same state as the 3D scene. They are the light
// mode for phones without WebGL, and the "Hình sổ tay" view for everyone else.
import { subSvg } from '../lib/subscript.js';
import { hookeLength, lever, LOOPS, concurrent, ramp } from './models.js';

const NAVY = '#0b2c7d';
const INK = '#14284b';
const KRAFT = '#d8a066';
const KRAFT_EDGE = '#8a5a22';
const BLUE = '#2f7fd0';
const RED = '#c8380f';
const text = (x, y, value, { size = 15, fill = INK, anchor = 'middle', weight = 700 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${subSvg(String(value))}</text>`;
const line = (x1, y1, x2, y2, stroke = INK, width = 2, extra = '') =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const wrap = (body, label) =>
  `<svg viewBox="0 0 640 420" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet" fill="none">${body}</svg>`;

// Upright box: 20 px per centimetre, C at (320, 40).
const U = 20;
const CX = 320;
const CY = 44;
function board() {
  let s = `<rect x="18" y="8" width="604" height="404" fill="${KRAFT}" stroke="${KRAFT_EDGE}" stroke-width="2"/><rect x="40" y="24" width="560" height="372" fill="#fff"/>`;
  for (let i = -12; i <= 12; i++) s += line(CX + i * U, CY, CX + i * U, CY + 15 * U, '#c3d2e6', 1);
  for (let i = 0; i <= 15; i++) s += line(CX - 12 * U, CY + i * U, CX + 12 * U, CY + i * U, '#c3d2e6', 1);
  s += line(CX - 12 * U, CY + 10 * U, CX + 12 * U, CY + 10 * U, INK, 3);
  for (let i = 0; i <= 100; i++)
    s += line(
      CX + 10,
      CY + (i * U) / 10,
      CX + (i % 10 ? (i % 5 ? 14 : 17) : 21),
      CY + (i * U) / 10,
      INK,
      i % 10 ? 0.7 : 1.4,
    );
  for (let i = 0; i < 10; i++) s += text(CX + 30, CY + i * U + 4, i, { size: 11 });
  for (let i = 1; i <= 12; i++) for (const q of [-1, 1]) s += text(CX + q * i * U, CY + 10 * U + 14, i, { size: 10 });
  return s;
}
const pin = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#e5532a" stroke="#8c2408" stroke-width="2"/>`;
function load(x, y, count) {
  let s = `<path d="M${x} ${y}q9 -9 9 2q0 8 -9 10q-9 3 -9 11q0 11 9 3" stroke="#5b6678" stroke-width="3"/>`;
  for (let i = 0; i < count; i++)
    s += `<rect x="${x - 14}" y="${y + 30 + i * 12}" width="28" height="12" rx="1.5" fill="#aeb9c8" stroke="#55627a" stroke-width="1.5"/>`;
  return s;
}
/** A round band left whole: two strands between its ends. */
function loop([x1, y1], [x2, y2]) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return `<rect x="-5" y="-5" width="${length + 10}" height="10" rx="5" transform="translate(${x1} ${y1}) rotate(${angle})" stroke="#e08e00" stroke-width="3"/>`;
}
function cartAt(x, y, label = '') {
  return `<g transform="translate(${x} ${y})"><rect x="-50" y="-42" width="100" height="32" fill="${KRAFT}" stroke="${KRAFT_EDGE}" stroke-width="2"/>${line(0, -42, 0, -10, RED, 2.5)}${[-28, 28].map((c) => `<circle cx="${c}" cy="-15" r="15" fill="${BLUE}" stroke="#12467f" stroke-width="2"/><circle cx="${c}" cy="-15" r="3" fill="#fff"/>`).join('')}${label ? text(-14, -22, label, { size: 15, fill: '#fff' }) : ''}</g>`;
}
function rulerStrip(x, y, height) {
  let s = `<rect x="${x - 2.5}" y="${y}" width="285" height="${height}" fill="#fffaf0" stroke="${KRAFT_EDGE}" stroke-width="2"/>`;
  for (let i = 0; i <= 28; i++) {
    s += line(x + i * 10, y, x + i * 10, y + (i % 5 ? 8 : 14), INK, 1.4);
    if (i % 5 === 0) s += text(x + i * 10, y + 28, i, { size: 12 });
  }
  return s;
}

const drawings = {
  'moment-luc'(s) {
    const { tilt } = lever(s);
    const y = CY + 10 * U;
    const degrees = (tilt * 180) / Math.PI;
    let ruler = `<rect x="-206" y="0" width="412" height="46" fill="#fdf0b8" fill-opacity=".55" stroke="#a8842c" stroke-width="1.5"/>`;
    for (let i = 0; i <= 200; i++)
      ruler += line(-200 + i * 2, 0, -200 + i * 2, i % 10 ? (i % 5 ? 4 : 7) : 11, INK, i % 10 ? 0.5 : 1.2);
    // The ruler's own numbers sit below those printed on the box.
    for (let i = 0; i <= 20; i += 5) ruler += text(-200 + i * 20, 38, i, { size: 13 });
    // The red line marks the middle of the hook on both scales.
    const hang = (d, n) => {
      const x = CX + d * U * Math.cos(tilt);
      const at = y + d * U * Math.sin(tilt);
      return n ? load(x, at - 4, n) + line(x, at - 9, x, at + 30, RED, 1.6) : '';
    };
    return (
      board() +
      line(CX, CY, CX, y, '#7a5230', 3) +
      `<g transform="translate(${CX} ${y}) rotate(${degrees})">${ruler}${line(0, 0, 0, 40, '#7a5230', 3)}</g>` +
      hang(-s.d1, s.n1) +
      hang(s.d2, s.n2) +
      pin(CX, CY) +
      text(CX - (s.d1 * U) / 2, y - 10, 'd₁', { fill: '#1e5aa8', size: 17 }) +
      (s.n2 ? text(CX + (s.d2 * U) / 2, y - 10, 'd₂', { fill: RED, size: 17 }) : '')
    );
  },
  'tong-hop-luc'(s) {
    if (s.calibrate) {
      const { a, b } = LOOPS[s.calibrate.band];
      const y = CY + (s.calibrate.nuts === 2 ? a : b) * U;
      return board() + loop([CX, CY], [CX, y]) + load(CX, y, s.calibrate.nuts) + pin(CX, CY);
    }
    const c = concurrent(s);
    const top = CY + U;
    const at = c.pins.map(([x, y]) => [CX + x * U, top - y * U]);
    const o = [CX + c.x * U, top - c.y * U];
    const angle = Math.round((c.alpha * 180) / Math.PI);
    return (
      board() +
      at.map((p) => loop(p, o)).join('') +
      load(o[0], o[1], 8) +
      at.map(([x, y]) => pin(x, y)).join('') +
      `<circle cx="${o[0]}" cy="${o[1]}" r="6" fill="${INK}"/>` +
      text(o[0] + 24, o[1] + 6, 'O') +
      text(o[0], o[1] - 44, 'α', { fill: RED, size: 20 }) +
      text((at[0][0] + o[0]) / 2 - 26, (at[0][1] + o[1]) / 2 + 12, 'F₁', { fill: '#1e5aa8', size: 17 }) +
      text((at[1][0] + o[0]) / 2 + 26, (at[1][1] + o[1]) / 2 + 12, 'F₂', { fill: '#1e5aa8', size: 17 }) +
      `<desc>${angle}</desc>`
    );
  },
  'dinh-luat-hooke'(s, live) {
    const y = CY + (live?.length ?? hookeLength(s.n)) * U;
    return (
      board() +
      line(CX, CY, CX, y, '#e08e00', 5, 'data-band') +
      `<g data-hanging><path d="M${CX - 20} ${y}L${CX} ${y - 7}L${CX + 20} ${y}L${CX} ${y + 7}Z" fill="#14161c"/>` +
      load(CX, y + 6, s.n) +
      text(CX - 34, y + 5, 'kim chỉ', { anchor: 'end' }) +
      '</g>' +
      pin(CX, CY)
    );
  },
  'bao-toan-co-nang'(s) {
    const { sin } = ramp(s);
    const angle = -(Math.asin(sin) * 180) / Math.PI;
    const k = 18;
    const base = 372;
    const x0 = 58;
    const end = [x0 + 28.5 * k * Math.cos(Math.asin(sin)), base - 28.5 * k * sin];
    const tops = ['#2c8a64', RED, '#1e5aa8', '#e8a317', '#5e4796'];
    const bookTop = base - 25 * k * sin;
    const height = (base - bookTop) / 5;
    let ruler = `<rect x="0" y="-9" width="${28.5 * k}" height="9" fill="#fdf3dc" stroke="${KRAFT_EDGE}" stroke-width="1.5"/>`;
    for (let i = 0; i <= 28; i++) ruler += line(i * k + 4, -9, i * k + 4, i % 5 ? -14 : -19, INK, 1.3);
    for (const [m, color] of [
      [4, '#1e5aa8'],
      [14, '#1e5aa8'],
      [24, RED],
    ])
      ruler += line(m * k + 4, 0, m * k + 4, -26, color, 4);
    const marks = `${text(9 * k, 26, 'đoạn đo 10 cm', { fill: '#1e5aa8', size: 16 })}${text(24 * k, 26, 'vạch 24', { fill: RED, size: 16 })}`;
    return (
      `<rect y="${base}" width="640" height="48" fill="#d5e2f0"/>` +
      tops
        .map(
          (c, i) =>
            `<rect x="${end[0] - 66}" y="${base - (i + 1) * height}" width="112" height="${height - 1.5}" fill="${c}"/>`,
        )
        .join('') +
      `<g transform="translate(${x0} ${base}) rotate(${angle})">${ruler}${marks}<g transform="translate(${s.mark * k + 4} -9) scale(1.8)">${s.nuts ? [-16, 0, 16].map((x) => `<rect x="${x - 6}" y="-49" width="12" height="7" fill="#aeb9c8" stroke="#55627a"/>`).join('') : ''}${cartAt(0, 0)}</g></g>`
    );
  },
  'va-cham'(s) {
    const k = 13.2;
    const x0 = 160;
    const px = (mark) => x0 + mark * k;
    const extra =
      s.type === 'elastic'
        ? `<path d="M${px(s.x1)} 250h20v26h-20" stroke="#5b6678" stroke-width="3"/>${line(px(s.x1) + 20, 246, px(s.x1) + 20, 280, '#e08e00', 5)}`
        : '';
    return (
      `<rect y="318" width="640" height="102" fill="#d5e2f0"/><g transform="translate(${x0} 90) scale(1.32)">${rulerStrip(0, 0, 172)}</g>` +
      `<g transform="translate(${px(s.x1 - 5)} 318) scale(1.32)">${cartAt(0, 0, '1')}</g><g transform="translate(${px(s.x2 + 5)} 318) scale(1.32)">${cartAt(0, 0, '2')}</g>` +
      extra
    );
  },
  'luc-huong-tam'(s) {
    // Smaller for a wide circle, and for cart 2, whose path leaves the circle.
    const scale = s.rod ? Math.min(1, 15 / s.r) : 0.82;
    const r = (140 / 15) * s.r;
    const angle = s.rod ? s.distance / s.r : 0;
    const x = 320 + (s.rod ? r * Math.sin(angle) : (s.distance / 15) * 140);
    const y = s.rod ? 205 + r * Math.cos(angle) : 205 + r;
    const top = `<g transform="translate(${x} ${y}) rotate(${(-angle * 180) / Math.PI})">${[-26, 26].map((c) => `<rect x="${c - 14}" y="-42" width="28" height="11" rx="2" fill="${BLUE}" transform="rotate(${s.rod ? Math.sign(c) * -9 : 0} ${c} 0)"/><rect x="${c - 14}" y="31" width="28" height="11" rx="2" fill="${BLUE}" transform="rotate(${s.rod ? Math.sign(c) * -9 : 0} ${c} 0)"/>`).join('')}<rect x="-46" y="-28" width="92" height="56" fill="#e6c6a2" stroke="${KRAFT_EDGE}" stroke-width="2"/>${line(0, -28, 0, 28, RED, 2)}${line(-20, 0, 26, 0, NAVY, 3)}<path d="M26 -7L40 0L26 7Z" fill="${NAVY}"/></g>`;
    return (
      `<g transform="translate(${s.rod ? 320 : 215} 205) scale(${scale}) translate(-320 -205)"><circle cx="320" cy="205" r="${r}" stroke="#1e5aa8" stroke-width="2" stroke-dasharray="7 6"/>` +
      (s.rod ? '' : line(320, 205 + r, 620, 205 + r, RED, 2.5, 'stroke-dasharray="8 7"')) +
      `${line(320, 205 + r - 33, 320, 205 + r + 53, RED, 3)}<rect x="283" y="168" width="74" height="74" fill="${KRAFT}" stroke="${KRAFT_EDGE}" stroke-width="2"/>` +
      (s.rod ? line(320, 205, x, y, '#b48a4a', 6) : '') +
      `<circle cx="320" cy="205" r="15" fill="${BLUE}" stroke="#12467f" stroke-width="2"/>` +
      top +
      '</g>'
    );
  },
};
const names = {
  'moment-luc': 'Thước treo ở vạch 10 với đai ốc hai bên',
  'tong-hop-luc': 'Hai vòng thun cùng giữ 8 đai ốc tại nút O',
  'dinh-luat-hooke': 'Sợi thun treo đai ốc cạnh thước dọc',
  'bao-toan-co-nang': 'Xe lăn trên tấm nền kê nghiêng',
  'va-cham': 'Hai xe lăn trước tấm nền làm thước',
  'luc-huong-tam': 'Xe lăn quanh tâm quay, nhìn từ trên xuống',
};
export const diagram = (id, state, live) => wrap(drawings[id](state, live), names[id]);

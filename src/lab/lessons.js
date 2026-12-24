// The six handbook lessons: wording, controls, worksheet columns and feedback rules.
// Wording follows "Sổ tay thí nghiệm CoreLab, bản 3". Physics lives in models.js.
import {
  balanceArm,
  BANDS,
  CART_KG,
  centripetal,
  collision,
  concurrent,
  differencePercent,
  G,
  hookeLength,
  lever,
  NUT_KG,
  NUT_N,
  orbit,
  RADIUS_M,
  ramp,
  resultant,
  slopeThroughOrigin,
} from './models.js';

export const STEPS = ['Tìm hiểu', 'Dự đoán', 'Lắp đặt', 'Tiến hành', 'Đo đạc', 'Phân tích', 'Kết luận'];
const formats = {};
export function number(value, digits = 2) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '';
  formats[digits] ??= new Intl.NumberFormat('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return formats[digits].format(value).replace('-', '−');
}
const sub = (letter, index) => `${letter}<sub>${index}</sub>`;
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const near = (a, b, e) => Math.abs(a - b) <= e;

/** Rows of a guided set are matched to recorded runs so that the worksheet shows what is still missing. */
export const done = (lesson, rows) => lesson.plan.map((item) => rows.some((row, i) => item.match(row, i, rows)));

export const lessons = [
  {
    id: 'moment-luc',
    no: 1,
    name: 'Moment lực',
    title: 'Thí nghiệm moment lực',
    book: 'Bài 21',
    pages: 'tr. 83–85',
    sheet: 'Bảng 1',
    hook: 'Vì sao một đai ốc cân được hai đai ốc?',
    question: 'Tác dụng làm quay của lực phụ thuộc những yếu tố nào?',
    source: 'SGK tr. 83, câu 3',
    equipment: ['Hộp kit dựng đứng', '1 đinh ghim, 30 cm dây treo', '2 móc chữ S, 4 đai ốc', 'Thước nhựa 15 cm'],
    theory: [
      '<b>Moment lực</b> M = F·d đặc trưng cho tác dụng làm quay của lực, đơn vị N·m. Cánh tay đòn d là khoảng cách từ trục quay đến giá của lực.',
      `Vật có trục quay cố định cân bằng khi ${sub('F', 1)}·${sub('d', 1)} = ${sub('F', 2)}·${sub('d', 2)}. Các đai ốc nặng như nhau, nên chỉ cần so sánh ${sub('n', 1)}·${sub('d', 1)} với ${sub('n', 2)}·${sub('d', 2)}.`,
    ],
    predict: {
      ask: 'Bên trái treo 2 đai ốc, cách dây 3 cm. Bên phải chỉ có 1 đai ốc. Muốn thước nằm ngang, phải treo nó cách dây bao xa?',
      options: ['Cũng 3 cm', 'Khoảng 1,5 cm', 'Khoảng 6 cm', 'Không thể cân bằng'],
      answer: 2,
      right: 'Lực nhỏ đi một nửa nên cánh tay đòn phải dài gấp đôi.',
    },
    assembly: [
      [
        'Dựng hộp trên cạnh dài',
        'Lấy hết đồ ra, đóng nắp lại. Dựng hộp trên cạnh dài 30 cm, quay mặt đáy có tờ kẻ vạch về phía bạn.',
      ],
      ['Ghim đinh vào điểm C', 'Chừa thân đinh ra khoảng 1 cm để thước không cọ vào mặt hộp.'],
      ['Treo thước', 'Buộc dây quanh thước tại vạch 7,5 rồi treo lên C, cạnh trên ngang vạch 10.'],
      ['Treo móc bên trái', 'Vắt móc chữ S qua cạnh trên của thước. Treo 2 đai ốc, cách dây 3 cm.'],
      ['Treo móc bên phải', 'Treo 1 đai ốc bằng móc thứ hai, ở gần dây trước.'],
    ],
    initial: { n1: 2, d1: 3, n2: 1, d2: 2 },
    controls: [
      { key: 'n1', type: 'nuts', label: `Đai ốc bên trái, ${sub('n', 1)}`, min: 1, max: 3 },
      {
        key: 'd1',
        type: 'choice',
        label: `Móc trái cách dây, ${sub('d', 1)}`,
        options: [
          [3, '3 cm'],
          [2.5, '2,5 cm'],
          [2, '2 cm'],
        ],
      },
      {
        key: 'd2',
        type: 'slide',
        label: 'Trượt móc phải',
        min: 1,
        max: 7,
        step: 0.05,
        ends: ['gần dây', 'ra xa'],
        hideValue: true,
      },
    ],
    run: 'Trượt móc phải ra xa từ từ, tới khi cạnh thước song song với vạch 10. Bạn cũng có thể kéo móc ngay trên hình.',
    status(state) {
      const { tilt, balanced } = lever(state);
      if (balanced) return { good: true, text: 'Thước đã nằm ngang. Sang bước đo.' };
      return {
        text:
          tilt > 0
            ? 'Đầu phải đang chúi xuống. Trượt móc vào gần dây hơn.'
            : 'Đầu trái đang chúi xuống. Trượt móc ra xa dây hơn.',
      };
    },
    ready: (state) => lever(state).balanced,
    notReady: 'Thước còn nghiêng nên chưa đo được. Quay lại bước Tiến hành và chỉnh cho thước nằm ngang.',
    reads: [
      {
        key: 'd2r',
        label: `Đọc ${sub('d', 2)} trên vạch 10, từ đường giữa đến móc phải`,
        actual: (s) => s.d2,
        max: 12,
        decimals: 2,
        unit: 'cm',
        step: 0.05,
        tolerance: 0.051,
      },
    ],
    record: (state, reading) => ({ n1: state.n1, d1: state.d1, n2: 1, d2: reading.d2r }),
    columns: [
      { label: `${sub('n', 1)} (trái)`, get: (r) => r.n1, digits: 0 },
      { label: `${sub('d', 1)} (cm)`, get: (r) => r.d1, digits: 1 },
      { label: `${sub('n', 2)} (phải)`, get: (r) => r.n2, digits: 0 },
      { label: `${sub('d', 2)} (cm)`, get: (r) => r.d2, digits: 2, measured: true },
      { label: `${sub('n', 1)}·${sub('d', 1)}`, get: (r) => r.n1 * r.d1, digits: 2, calc: true },
      { label: `${sub('n', 2)}·${sub('d', 2)}`, get: (r) => r.n2 * r.d2, digits: 2, calc: true },
      { label: 'Chênh lệch (%)', get: (r) => differencePercent(r.n1 * r.d1, r.n2 * r.d2), digits: 1, calc: true },
    ],
    csv: ['n1', 'd1_cm', 'n2', 'd2_cm', 'n1d1', 'n2d2', 'difference_percent'],
    plan: [
      {
        label: `${sub('n', 1)} = 2, ${sub('d', 1)} = 3 cm`,
        match: (r) => r.n1 === 2 && r.d1 === 3,
        set: { n1: 2, d1: 3 },
      },
      {
        label: `${sub('n', 1)} = 2, ${sub('d', 1)} = 2,5 cm`,
        match: (r) => r.n1 === 2 && r.d1 === 2.5,
        set: { n1: 2, d1: 2.5 },
      },
      {
        label: `${sub('n', 1)} = 2, ${sub('d', 1)} = 2 cm`,
        match: (r) => r.n1 === 2 && r.d1 === 2,
        set: { n1: 2, d1: 2 },
      },
      {
        label: `${sub('n', 1)} = 3, ${sub('d', 1)} = 2 cm`,
        match: (r) => r.n1 === 3 && r.d1 === 2,
        set: { n1: 3, d1: 2 },
      },
    ],
    check: {
      ask: (r) => `Tính ${sub('n', 2)}·${sub('d', 2)} = 1 × ${number(r.d2)}`,
      value: (r) => r.d2,
      digits: 2,
      unit: '',
    },
    chart: {
      x: (r) => r.n1 * r.d1,
      y: (r) => r.n2 * r.d2,
      xLabel: 'n₁·d₁',
      yLabel: 'n₂·d₂',
      max: [8, 8],
      line: () => 1,
      lineLabel: 'hai tích bằng nhau',
    },
    analyse(rows) {
      const gap = mean(rows.map((r) => differencePercent(r.n1 * r.d1, r.n2 * r.d2)));
      const lower = rows.filter((r) => r.d2 < r.n1 * r.d1).length;
      return `Hai tích lệch nhau trung bình ${number(gap, 1)}%. ${lower === rows.length ? 'Lần nào n₂·d₂ cũng nhỏ hơn một chút: móc chữ S cũng có trọng lượng, nên bên phải được “tặng” thêm một ít lực.' : 'Điểm nằm sát đường chéo nghĩa là hai tích gần bằng nhau.'}`;
    },
    conclude: {
      ask: `Khi thước cân bằng, ${sub('n', 1)}·${sub('d', 1)} và ${sub('n', 2)}·${sub('d', 2)}`,
      options: [
        'gần bằng nhau, sai lệch trong phạm vi đo',
        'khác nhau nhiều',
        'chỉ bằng nhau khi hai bên treo số đai ốc như nhau',
      ],
      answer: 0,
    },
    errors: [
      'Móc chữ S cũng có trọng lượng, nên d₂ đo được thường nhỏ hơn d₂ tính theo quy tắc một chút.',
      'Dây treo lệch khỏi vạch 7,5 hoặc thước cọ vào hộp.',
    ],
    exercises: [
      'Câu 3, tr. 84: lập tích F₁·d₁ và F₂·d₂ khi cân bằng rồi so sánh.',
      'Câu b, tr. 84 (bập bênh, Hình 21.4): tính d₁.',
    ],
    model: `Mô hình tính cả trọng lượng móc chữ S, giả định bằng ${number(0.1, 1)} đai ốc.`,
  },
  {
    id: 'tong-hop-luc',
    no: 2,
    name: 'Tổng hợp lực',
    title: 'Thí nghiệm tổng hợp hai lực đồng quy',
    book: 'Bài 22',
    pages: 'tr. 86–89',
    sheet: 'Bảng 2',
    hook: 'Hai sợi thun cùng kéo. Cộng lại được bao nhiêu?',
    question:
      'Hai lực F₁ và F₂ tác dụng lên một vật. Làm thế nào xác định hợp lực của hai lực này bằng dụng cụ thí nghiệm?',
    source: 'SGK tr. 86, mở đầu Bài 22',
    equipment: [
      'Hộp kit dựng đứng',
      '2 sợi thun, 2 dải đo, 1 kim chỉ',
      '2 đinh ghim, 1 móc chữ S',
      '8 đai ốc, thước đo độ',
    ],
    theory: [
      `<b>Quy tắc hình bình hành:</b> F² = ${sub('F', 1)}² + ${sub('F', 2)}² + 2·${sub('F', 1)}·${sub('F', 2)}·cos α. Nút O đứng yên nên hợp lực F của hai sợi thun cân bằng với trọng lượng P = n·m·g của các đai ốc.`,
      '<b>Sợi thun làm lực kế:</b> treo 2 đai ốc sợi dài a, treo 8 đai ốc sợi dài b. Khi sợi dài ℓ thì lực kéo bằng trọng lượng của x đai ốc, x = 2 + 6·(ℓ − a) ÷ (b − a), và F = x·m·g.',
    ],
    predict: {
      ask: 'Hai sợi thun cùng giữ 8 đai ốc. Nếu cộng thẳng độ lớn F₁ + F₂, kết quả so với trọng lượng P sẽ thế nào?',
      options: ['Đúng bằng P', 'Lớn hơn P', 'Nhỏ hơn P'],
      answer: 1,
      right: 'Hai sợi kéo xiên nên một phần lực triệt tiêu nhau theo phương ngang. Phải cộng theo hình bình hành.',
    },
    assembly: [
      ['Dựng hộp trên cạnh dài', 'Quay mặt đáy có tờ kẻ vạch về phía bạn, kê cho hộp đứng thẳng.'],
      ['Ghim hai đinh', 'Ghim xuyên qua lỗ dải đo, hai đinh cao bằng nhau, mỗi đinh cách đường giữa 5 cm.'],
      ['Treo hai sợi thun', 'Mỗi sợi treo vào một đinh, hai vòng dưới móc chung vào một móc chữ S.'],
      ['Treo 8 đai ốc', 'Chỗ hai sợi gặp nhau là nút O. Đợi nút O đứng yên.'],
      ['Đặt dải đo và thước đo độ', 'Xoay dải đo nằm dọc từng sợi, đặt tâm thước đo độ tại O.'],
    ],
    calibration: true,
    initial: { spread: 5, drop: 0, tools: true },
    controls: [
      {
        key: 'spread',
        type: 'slide',
        label: 'Mỗi đinh cách đường giữa',
        min: 3,
        max: 6,
        step: 0.5,
        unit: 'cm',
        digits: 1,
      },
      {
        key: 'drop',
        type: 'slide',
        label: 'Đinh phải thấp hơn đinh trái',
        min: 0,
        max: 3,
        step: 0.5,
        unit: 'cm',
        digits: 1,
      },
    ],
    run: 'Đổi chỗ ghim đinh rồi xem nút O tự tìm vị trí cân bằng mới. Tải luôn là 8 đai ốc.',
    status: (s) => ({
      good: true,
      text: s.drop
        ? 'Hai đinh cao thấp khác nhau, nút O lệch khỏi đường giữa.'
        : 'Hai đinh cao bằng nhau, nút O nằm trên đường giữa.',
    }),
    ready: () => true,
    reads: [
      {
        key: 'l1',
        label: 'Đọc ℓ của sợi 1 trên dải đo',
        actual: (s) => concurrent(s).lengths[0],
        max: 12,
        decimals: 2,
        unit: 'cm',
        step: 0.05,
        tolerance: 0.055,
      },
      {
        key: 'l2',
        label: 'Đọc ℓ của sợi 2 trên dải đo',
        actual: (s) => concurrent(s).lengths[1],
        max: 12,
        decimals: 2,
        unit: 'cm',
        step: 0.05,
        tolerance: 0.055,
      },
      {
        key: 'alpha',
        label: 'Đọc góc α giữa hai sợi',
        actual: (s) => (concurrent(s).alpha * 180) / Math.PI,
        max: 180,
        decimals: 0,
        unit: '°',
        step: 1,
        tolerance: 1.05,
        degrees: true,
      },
    ],
    record: (state, r) => ({ spread: state.spread, drop: state.drop, l1: r.l1, l2: r.l2, alpha: r.alpha }),
    forces(r) {
      const f = [r.l1, r.l2].map((l, i) => (2 + (6 * (l - BANDS[i].a)) / (BANDS[i].b - BANDS[i].a)) * NUT_N);
      return { f1: f[0], f2: f[1], f: resultant(f[0], f[1], r.alpha) };
    },
    columns: [
      {
        label: 'Vị trí đinh',
        get: (r) =>
          `cách giữa ${number(r.spread, r.spread % 1 ? 1 : 0)} cm${r.drop ? `, lệch cao ${number(r.drop, r.drop % 1 ? 1 : 0)} cm` : ''}`,
      },
      { label: 'ℓ sợi 1 (cm)', get: (r) => r.l1, digits: 2, measured: true },
      { label: 'ℓ sợi 2 (cm)', get: (r) => r.l2, digits: 2, measured: true },
      { label: 'α (°)', get: (r) => r.alpha, digits: 0, measured: true },
      { label: `${sub('F', 1)} (N)`, get: (r) => lessons[1].forces(r).f1, digits: 3, calc: true },
      { label: `${sub('F', 2)} (N)`, get: (r) => lessons[1].forces(r).f2, digits: 3, calc: true },
      { label: 'F tính được (N)', get: (r) => lessons[1].forces(r).f, digits: 3, calc: true },
      { label: 'P = 8·m·g (N)', get: () => 8 * NUT_N, digits: 3, calc: true },
    ],
    csv: ['pin_position', 'l1_cm', 'l2_cm', 'alpha_deg', 'F1_N', 'F2_N', 'F_resultant_N', 'P_N'],
    plan: [
      { label: 'Cách giữa 5 cm', match: (r) => r.spread === 5 && !r.drop, set: { spread: 5, drop: 0 } },
      { label: 'Cách giữa 4 cm', match: (r) => r.spread === 4 && !r.drop, set: { spread: 4, drop: 0 } },
      { label: 'Cao thấp khác nhau', match: (r) => r.drop > 0, set: { spread: 5, drop: 2 } },
    ],
    check: {
      ask: (r) =>
        `Sợi 1 dài ℓ = ${number(r.l1)} cm, a = ${number(BANDS[0].a)} cm, b = ${number(BANDS[0].b)} cm. Tính x = 2 + 6·(ℓ − a) ÷ (b − a)`,
      value: (r) => 2 + (6 * (r.l1 - BANDS[0].a)) / (BANDS[0].b - BANDS[0].a),
      digits: 1,
      unit: 'đai ốc',
    },
    chart: {
      x: () => 8 * NUT_N,
      y: (r) => lessons[1].forces(r).f,
      xLabel: 'P (N)',
      yLabel: 'F tính được (N)',
      max: [0.5, 0.5],
      line: () => 1,
      lineLabel: 'F = P',
    },
    analyse(rows) {
      const gaps = rows.map((r) => differencePercent(lessons[1].forces(r).f, 8 * NUT_N));
      const f = lessons[1].forces(rows.at(-1));
      return `F tính theo hình bình hành lệch P trung bình ${number(mean(gaps), 1)}%. Ở lượt cuối, cộng thẳng F₁ + F₂ được ${number(f.f1 + f.f2, 3)} N, lớn hơn P = ${number(8 * NUT_N, 3)} N. Đọc lệch nửa milimét đã làm mỗi lực sai khoảng nửa đai ốc.`;
    },
    conclude: {
      ask: 'Hợp lực F tính theo quy tắc hình bình hành so với P',
      options: ['gần bằng P, trong phạm vi sai số đọc thước', 'luôn lớn hơn P nhiều lần', 'bằng tổng độ lớn F₁ + F₂'],
      answer: 0,
    },
    errors: [
      'Đọc lệch nửa milimét làm mỗi lực sai khoảng nửa đai ốc, tức khoảng 10%.',
      'Sợi thun chưa ổn định hoặc cọ vào mặt hộp.',
    ],
    exercises: ['Câu 3 phần Thiết kế phương án, tr. 86.', 'Nhận xét và đánh giá kết quả, câu 1 và câu 2, tr. 87.'],
    model: 'Hai sợi thun trong mô hình có chiều dài mốc khác nhau, giống hai sợi thật. Mỗi sợi phải lấy chuẩn riêng.',
  },
  {
    id: 'bao-toan-co-nang',
    no: 3,
    name: 'Bảo toàn cơ năng',
    title: 'Thí nghiệm bảo toàn cơ năng',
    book: 'Bài 26',
    pages: 'tr. 102–105',
    sheet: 'Bảng 3',
    hook: 'Thêm đai ốc lên xe, xe có xuống dốc nhanh hơn?',
    question: 'Độ giảm của thế năng có bằng độ tăng của động năng, hay cơ năng không đổi không?',
    source: 'Dựa theo SGK tr. 103',
    equipment: ['1 xe lăn trục thẳng', 'Tấm nền in thước', '3 đai ốc', 'Chồng sách, thước, điện thoại'],
    theory: [
      '<b>Cơ năng</b> là tổng động năng và thế năng: W = ½·m·v² + m·g·h. Nếu chỉ có trọng lực sinh công thì cơ năng được bảo toàn.',
      'Xe được thả không vận tốc đầu nên m·g·h = ½·m·v², tức là <b>g·h = v² ÷ 2</b>. Khối lượng m có ở cả hai vế nên bị triệt tiêu.',
    ],
    predict: {
      ask: 'Đặt thêm 3 đai ốc lên xe rồi thả lại từ cùng độ cao. Tốc độ của xe ở đoạn đo sẽ thế nào?',
      options: ['Nhanh hơn rõ rệt', 'Gần như không đổi', 'Chậm hơn rõ rệt'],
      answer: 1,
      right: 'Khối lượng xuất hiện ở cả thế năng lẫn động năng nên bị triệt tiêu.',
    },
    assembly: [
      ['Xếp chồng sách', 'Chồng sách cao khoảng 7 cm.'],
      ['Kê tấm nền', 'Đầu có vạch Xuất phát nằm trên chồng sách, đầu kia chạm bàn.'],
      ['Đặt xe vào vạch 24', 'Vạch giữa của xe nằm ngay vạch Xuất phát.'],
    ],
    initial: { height: 7, nuts: 0, mark: 24 },
    controls: [
      { key: 'height', type: 'slide', label: 'Chồng sách cao', min: 4, max: 10, step: 0.5, unit: 'cm', digits: 1 },
      {
        key: 'nuts',
        type: 'choice',
        label: 'Đai ốc trên xe',
        options: [
          [0, 'Không'],
          [3, 'Thêm 3'],
        ],
      },
    ],
    run: 'Bấm Buông tay để thả xe. Điện thoại ảo sẽ quay chậm toàn bộ đường chạy.',
    action: 'Buông tay',
    video: {
      model: (s) => ramp(s),
      seconds: (s) => Math.min(1.6, ramp(s).timeTo(2)),
      frame: (s, t) => ({ mark: Math.max(2, ramp(s).mark(t)) }),
      readout: (s, t) => `Vạch giữa xe đang ở vạch ${number(Math.max(2, ramp(s).mark(t)), 1)}`,
      marks: [
        {
          key: 'a',
          label: 'Vạch giữa xe tới vạch 14',
          test: (s, t) => near(ramp(s).mark(t), 14, 0.26),
          hint: 'Tua tới khung hình vạch giữa xe ngang vạch 14.',
        },
        {
          key: 'b',
          label: 'Vạch giữa xe tới vạch 4',
          test: (s, t) => near(ramp(s).mark(t), 4, 0.36),
          hint: 'Tua tiếp tới khung hình vạch giữa xe ngang vạch 4.',
        },
      ],
    },
    reads: [
      {
        key: 'h',
        label: 'Đo hiệu độ cao h giữa vạch 24 và vạch 9',
        actual: (s) => ramp(s).h * 100,
        max: 8,
        decimals: 2,
        unit: 'cm',
        step: 0.05,
        tolerance: 0.055,
      },
    ],
    record: (state, r) => ({ nuts: state.nuts, height: state.height, h: r.h / 100, N: r.b - r.a, fps: r.fps }),
    speed: (r) => 0.1 / (r.N / r.fps),
    columns: [
      { label: 'Đai ốc', get: (r) => r.nuts, digits: 0 },
      { label: 'h (m)', get: (r) => r.h, digits: 4, measured: true },
      { label: 'Số hình N', get: (r) => r.N, digits: 0, measured: true },
      { label: 't (s)', get: (r) => r.N / r.fps, digits: 3, calc: true },
      { label: 'v = 0,10 ÷ t (m/s)', get: (r) => lessons[2].speed(r), digits: 2, calc: true },
      { label: 'g·h (J/kg)', get: (r) => G * r.h, digits: 3, calc: true },
      { label: 'v² ÷ 2 (J/kg)', get: (r) => lessons[2].speed(r) ** 2 / 2, digits: 3, calc: true },
    ],
    csv: ['nuts', 'h_m', 'frames', 't_s', 'v_m_s', 'gh_J_kg', 'half_v2_J_kg'],
    plan: [
      { label: 'Lần 1, xe không', match: (r) => !r.nuts, set: { height: 7, nuts: 0 } },
      {
        label: 'Lần 2, xe không',
        match: (r, i, all) => !r.nuts && all.filter((x) => !x.nuts).length > 1,
        set: { height: 7, nuts: 0 },
      },
      { label: 'Thêm 3 đai ốc', match: (r) => r.nuts === 3, set: { height: 7, nuts: 3 } },
    ],
    check: {
      ask: (r) => `Máy quay ${r.fps} hình mỗi giây, N = ${r.N}. Tính v = 0,10 ÷ (N ÷ ${r.fps})`,
      value: (r) => 0.1 / (r.N / r.fps),
      digits: 2,
      unit: 'm/s',
    },
    chart: {
      x: (r) => G * r.h,
      y: (r) => lessons[2].speed(r) ** 2 / 2,
      xLabel: 'g·h (J/kg)',
      yLabel: 'v² ÷ 2 (J/kg)',
      max: [0.6, 0.6],
      line: () => 1,
      lineLabel: 'cơ năng bảo toàn',
    },
    analyse(rows) {
      const loss = mean(rows.map((r) => 100 * (1 - lessons[2].speed(r) ** 2 / 2 / (G * r.h))));
      const plain = rows.filter((r) => !r.nuts);
      const loaded = rows.filter((r) => r.nuts && plain.some((p) => p.height === r.height));
      const same = loaded.length ? plain.filter((p) => p.height === loaded[0].height) : [];
      const compare = loaded.length
        ? ` Thêm 3 đai ốc, v đổi từ ${number(mean(same.map(lessons[2].speed)))} thành ${number(mean(loaded.map(lessons[2].speed)))} m/s: gần như không đổi.`
        : ' Hãy đo thêm một lượt có 3 đai ốc, giữ nguyên chồng sách.';
      return `Phần cơ năng hao hụt trung bình ${number(loss, 0)}%, do ma sát và do bánh xe quay cũng mang động năng.${compare}`;
    },
    conclude: {
      ask: 'Khi xe xuống dốc, độ giảm thế năng so với độ tăng động năng',
      options: [
        'gần bằng nhau, phần hao hụt nhỏ do ma sát và bánh xe quay',
        'luôn khác nhau hoàn toàn',
        'chỉ bằng nhau khi xe nặng thêm',
      ],
      answer: 0,
    },
    errors: [
      'Ma sát ở trục và lực cản không khí lấy bớt cơ năng của xe.',
      'Bánh xe quay cũng có động năng mà công thức trên bỏ qua. Vì vậy v² ÷ 2 thường nhỏ hơn g·h.',
    ],
    exercises: [
      'Câu 3, tr. 103: nếu bỏ qua ma sát thì A và B cùng độ cao, điều đó chứng tỏ gì?',
      'Câu 2, tr. 105: xác định động năng và thế năng của vật.',
    ],
    model: 'Mô hình giả định hệ số ma sát lăn 0,008 và bánh xe giữ khoảng 8% động năng.',
  },
  {
    id: 'va-cham',
    no: 4,
    name: 'Va chạm mềm và va chạm đàn hồi',
    title: 'Thí nghiệm va chạm mềm và va chạm đàn hồi',
    book: 'Bài 29, 30',
    pages: 'tr. 113–118',
    sheet: 'Bảng 4',
    hook: 'Hai xe dính vào nhau. Tốc độ còn lại bao nhiêu?',
    question: 'Làm thế nào xác định được động lượng của hai xe trước và sau va chạm bằng dụng cụ thí nghiệm?',
    source: 'SGK tr. 116, mở đầu Bài 30',
    equipment: [
      '2 xe lăn trục thẳng, tấm nền',
      'Băng gai (2 mặt), 1 dây thun',
      '1 kẹp giấy',
      'Sách để dựng tấm nền, điện thoại',
    ],
    theory: [
      `<b>Động lượng</b> p = m·v, đơn vị kg·m/s. Động lượng toàn phần của hệ kín không đổi: ${sub('m', 1)}·${sub('v', 1)} = ${sub('m', 1)}·${sub('v′', 1)} + ${sub('m', 2)}·${sub('v′', 2)} (xe 2 ban đầu đứng yên).`,
      `Hai xe giống nhau, <b>va chạm mềm</b>: hai xe dính nhau, v′ = ${sub('v', 1)} ÷ 2. <b>Va chạm đàn hồi</b>: xe 1 dừng lại, xe 2 chạy đi với ${sub('v′', 2)} = ${sub('v', 1)}.`,
    ],
    predict: {
      ask: 'Xe 1 đâm vào xe 2 đang đứng yên rồi dính chặt. Hai xe giống nhau. Tốc độ chung sau va chạm sẽ là bao nhiêu?',
      options: ['Bằng tốc độ xe 1 lúc đầu', 'Khoảng một nửa', 'Khoảng một phần tư', 'Cả hai dừng lại'],
      answer: 1,
      right: 'Động lượng giữ nguyên mà khối lượng chuyển động tăng gấp đôi, nên tốc độ còn một nửa.',
    },
    assembly: [
      ['Dựng tấm nền làm thước', 'Kê sách phía sau cho tấm nền đứng thẳng.'],
      ['Đặt xe 1', 'Đầu xe 1 ở vạch 2. Dán mặt gai của băng gai vào đầu xe.'],
      ['Đặt xe 2', 'Đuôi xe 2 ở vạch 12. Dán mặt lông vào đuôi xe, cao bằng mặt gai.'],
    ],
    initial: { type: 'soft', speed: 0.5, nuts2: 0, x1: 2, x2: 12 },
    controls: [
      {
        key: 'type',
        type: 'choice',
        label: 'Kiểu va chạm',
        options: [
          ['soft', 'Mềm, băng gai'],
          ['elastic', 'Đàn hồi, dây thun'],
        ],
      },
      {
        key: 'speed',
        type: 'slide',
        label: 'Đẩy xe 1',
        min: 0.3,
        max: 0.8,
        step: 0.05,
        ends: ['nhẹ', 'mạnh'],
        hideValue: true,
      },
      {
        key: 'nuts2',
        type: 'choice',
        label: 'Đai ốc trên xe 2',
        options: [
          [0, 'Không'],
          [3, 'Thêm 3'],
        ],
      },
    ],
    run: 'Đẩy nhẹ xe 1 về phía xe 2, buông tay khi đầu xe chưa tới vạch 7.',
    action: 'Đẩy xe 1',
    video: {
      seconds: (s) => {
        const m = collision(s);
        return Math.min(2.2, m.hitTime + Math.max(0.14 / m.after2, 0.25));
      },
      frame: (s, t) => collision(s).at(t),
      readout(s, t) {
        const m = collision(s);
        const p = m.at(t);
        return `${t <= m.hitTime ? 'Trước va chạm' : 'Sau va chạm'} · đầu xe 1 ở vạch ${number(p.x1, 1)} · đuôi xe 2 ở vạch ${number(p.x2, 1)}`;
      },
      marks: [
        {
          key: 'a',
          label: 'Xe 1 bắt đầu 5 cm cuối trước va chạm',
          test: (s, t) => {
            const m = collision(s);
            return near(m.at(t).x1, m.contact - 5, 0.24);
          },
          hint: (s) => `Tua tới khi đầu xe 1 ở vạch ${number(collision(s).contact - 5, 1)}.`,
        },
        {
          key: 'b',
          label: 'Hai xe vừa chạm nhau',
          test: (s, t) => {
            const m = collision(s);
            return near(t, m.hitTime, 0.006) || (t <= m.hitTime && near(m.at(t).x1, m.contact, 0.24));
          },
          hint: (s) => `Tua tới khi đầu xe 1 ở vạch ${number(collision(s).contact, 1)}, lúc hai xe chạm nhau.`,
        },
        {
          key: 'c',
          label: 'Đuôi xe 2 đi được 5 cm sau va chạm',
          test: (s, t) => near(collision(s).at(t).x2, 17, 0.24),
          hint: 'Tua tới khi đuôi xe 2 ở vạch 17.',
        },
      ],
    },
    record(state, r) {
      const row = { type: state.type, nuts2: state.nuts2, N1: r.b - r.a, N2: r.c - r.b, fps: r.fps, x: 0 };
      // Cart 1 barely moves after an elastic hit, so its drift is read over the same frames as cart 2.
      if (state.type === 'elastic') {
        const m = collision(state);
        row.x = Math.round((m.at(r.c / r.fps).x1 - m.at(r.b / r.fps).x1) * 10) / 10;
      }
      return row;
    },
    motion(r) {
      const m1 = CART_KG;
      const m2 = CART_KG + r.nuts2 * NUT_KG;
      const v1 = 0.05 / (r.N1 / r.fps);
      const v2 = 0.05 / (r.N2 / r.fps);
      const v1After = r.type === 'soft' ? v2 : r.x / 100 / (r.N2 / r.fps);
      return { v1, v2, v1After, before: m1 * v1, after: m1 * v1After + m2 * v2, m1, m2 };
    },
    columns: [
      { label: 'Kiểu', get: (r) => (r.type === 'soft' ? 'Mềm' : 'Đàn hồi') + (r.nuts2 ? ', xe 2 thêm 3 đai ốc' : '') },
      { label: 'N trước', get: (r) => r.N1, digits: 0, measured: true },
      { label: 'N sau', get: (r) => r.N2, digits: 0, measured: true },
      { label: `${sub('v', 1)} (m/s)`, get: (r) => lessons[3].motion(r).v1, digits: 2, calc: true },
      { label: `${sub('v′', 1)} (m/s)`, get: (r) => lessons[3].motion(r).v1After, digits: 2, calc: true },
      { label: `${sub('v′', 2)} (m/s)`, get: (r) => lessons[3].motion(r).v2, digits: 2, calc: true },
      { label: 'p trước (kg·m/s)', get: (r) => lessons[3].motion(r).before, digits: 4, calc: true },
      { label: 'p′ sau (kg·m/s)', get: (r) => lessons[3].motion(r).after, digits: 4, calc: true },
    ],
    csv: [
      'type',
      'frames_before',
      'frames_after',
      'v1_m_s',
      'v1_after_m_s',
      'v2_after_m_s',
      'p_before_kg_m_s',
      'p_after_kg_m_s',
    ],
    plan: [
      { label: 'Va chạm mềm', match: (r) => r.type === 'soft' && !r.nuts2, set: { type: 'soft', nuts2: 0 } },
      { label: 'Va chạm đàn hồi', match: (r) => r.type === 'elastic' && !r.nuts2, set: { type: 'elastic', nuts2: 0 } },
      {
        label: 'Mềm, xe 2 thêm 3 đai ốc',
        match: (r) => r.type === 'soft' && r.nuts2 === 3,
        set: { type: 'soft', nuts2: 3 },
      },
    ],
    check: {
      ask: (r) => `Xe 1 đi 0,05 m trong ${r.N1} hình, máy quay ${r.fps} hình mỗi giây. Tính ${sub('v', 1)}`,
      value: (r) => 0.05 / (r.N1 / r.fps),
      digits: 2,
      unit: 'm/s',
    },
    chart: {
      x: (r) => lessons[3].motion(r).before * 1000,
      y: (r) => lessons[3].motion(r).after * 1000,
      xLabel: 'p trước (g·m/s)',
      yLabel: 'p′ sau (g·m/s)',
      max: [36, 36],
      line: () => 1,
      lineLabel: 'động lượng bảo toàn',
    },
    analyse(rows) {
      const gap = mean(rows.map((r) => differencePercent(lessons[3].motion(r).before, lessons[3].motion(r).after)));
      const soft = rows.find((r) => r.type === 'soft' && !r.nuts2);
      const elastic = rows.find((r) => r.type === 'elastic');
      const parts = [`Động lượng trước và sau lệch nhau trung bình ${number(gap, 0)}%.`];
      if (soft)
        parts.push(
          `Va chạm mềm: v′ bằng ${number(lessons[3].motion(soft).v2 / lessons[3].motion(soft).v1)} lần v₁, gần một nửa.`,
        );
      if (elastic) parts.push('Va chạm đàn hồi: xe 1 gần như dừng, xe 2 mang đi phần lớn động lượng.');
      else parts.push('Hãy đo thêm một lượt đàn hồi để so sánh.');
      return parts.join(' ');
    },
    conclude: {
      ask: 'Động lượng của hai xe trước và sau va chạm',
      options: [
        'gần bằng nhau ở cả hai kiểu va chạm',
        'chỉ bằng nhau khi va chạm đàn hồi',
        'mất đi một nửa khi va chạm mềm',
      ],
      answer: 0,
    },
    errors: [
      'Ma sát làm xe chậm dần, hai xe nặng không bằng nhau.',
      'Dây thun không đàn hồi hoàn toàn nên sau va chạm xe 1 có thể còn chạy chậm.',
    ],
    exercises: [
      'Nhận xét kết quả, câu 1, tr. 118: so sánh động lượng trước và sau va chạm.',
      'Câu 1 và 2, tr. 115 (Hình 29.2): động lượng và động năng trong va chạm mềm.',
    ],
    model: `Mô hình giả định mỗi xe nặng ${number(CART_KG * 1000, 0)} g. Khi làm thật, hãy cân xe của bạn.`,
  },
  {
    id: 'luc-huong-tam',
    no: 5,
    name: 'Lực hướng tâm',
    title: 'Thí nghiệm lực hướng tâm',
    book: 'Bài 32',
    pages: 'tr. 123–126',
    sheet: 'Bảng 5',
    hook: 'Tháo que nối ra, xe sẽ đi đường nào?',
    question: 'Lực nào làm vật chuyển động tròn? Nếu không còn lực đó thì vật sẽ chuyển động thế nào?',
    source: 'Dựa theo SGK tr. 123, câu 1 và 2',
    equipment: ['2 xe lăn', 'Tâm quay, que đứng, ống hút, que nối', '3 đai ốc, băng keo', 'Thước, điện thoại'],
    theory: [
      '<b>Lực hướng tâm</b> là lực (hay hợp lực) tác dụng lên vật chuyển động tròn đều và hướng vào tâm: F = m·v² ÷ r. Khi v tăng gấp đôi thì lực cần có tăng gấp 4.',
      'Ở đây que nối và ma sát giữa bánh xe với mặt sàn cùng giữ xe trên vòng tròn. Tốc độ trên vòng tròn: v = 2π·r ÷ T, với T là thời gian đi một vòng.',
    ],
    predict: {
      ask: 'Xe trục thẳng, không gắn que nối, được đẩy theo phương tiếp tuyến của vòng tròn. Xe sẽ chạy thế nào?',
      options: ['Vẫn đi theo vòng tròn', 'Đi thẳng theo tiếp tuyến', 'Văng thẳng ra xa tâm'],
      answer: 1,
      right: 'Không còn lực kéo vào tâm thì xe giữ nguyên hướng đang chạy, tức là tiếp tuyến của vòng tròn.',
    },
    assembly: [
      ['Lắp tâm quay', 'Cắm que đứng vào đế, lồng ống hút, chụp nắp chặn. Dán 4 cạnh đế xuống sàn phẳng.'],
      ['Kẻ đường tròn', 'Bán kính r = 15 cm, trống ít nhất 50 × 50 cm.'],
      ['Đổi trục xe 1', 'Thành phía tâm dùng lỗ 3 và 7, thành ngoài vẫn dùng lỗ 2 và 8. Hai trục cùng chỉ vào tâm.'],
      ['Gắn que nối', 'Dán một đầu vào ống hút, đầu kia ngang miệng xe, đúng vạch giữa.'],
    ],
    initial: { speed: 0.55, nuts: 0, rod: true, distance: 0 },
    controls: [
      {
        key: 'rod',
        type: 'choice',
        label: 'Xe thử',
        options: [
          [true, 'Xe 1, có que nối'],
          [false, 'Xe 2, không que nối'],
        ],
      },
      {
        key: 'speed',
        type: 'choice',
        label: 'Đẩy đuôi xe',
        options: [
          [0.55, 'Chậm'],
          [0.9, 'Nhanh'],
        ],
      },
      {
        key: 'nuts',
        type: 'choice',
        label: 'Đai ốc trên xe',
        options: [
          [0, 'Không'],
          [3, 'Thêm 3'],
        ],
        when: (s) => s.rod,
      },
    ],
    run: 'Đẩy nhẹ đuôi xe rồi buông. Quay video để đo thời gian xe đi hết một vòng.',
    action: 'Đẩy đuôi xe',
    status: (s) =>
      s.rod
        ? null
        : { good: true, text: 'Xe 2 không có que nối nên không có số đo T. Hãy đẩy và quan sát hướng chạy.' },
    video: {
      seconds: (s) => (s.rod ? Math.min(orbit(s).timeFor(1) + 0.25, orbit(s).stop) : 0.75),
      frame: (s, t) => ({ distance: 100 * orbit(s).distance(t) }),
      readout: (s, t) =>
        s.rod ? `Xe đã đi ${number(orbit(s).laps(t))} vòng` : 'Xe chạy thẳng theo tiếp tuyến, không đi theo vòng tròn',
      marks: [
        {
          key: 'a',
          label: 'Vạch giữa xe qua vạch tính vòng',
          test: (s, t) => near(orbit(s).laps(t), 0, 0.012),
          hint: 'Tua về lúc vạch giữa xe ngay vạch đỏ, xe đã đi 0,00 vòng.',
        },
        {
          key: 'b',
          label: 'Xe đi hết một vòng',
          test: (s, t) => near(orbit(s).laps(t), 1, 0.012),
          hint: 'Tua tới khi xe đi đúng 1,00 vòng, vạch giữa về lại vạch đỏ.',
        },
      ],
    },
    measurable: (s) => s.rod,
    notReady: 'Xe 2 không đi hết vòng nên không đo T. Chọn lại xe 1 có que nối để đo.',
    record: (state, r) => ({ push: state.speed, nuts: state.nuts, m: orbit(state).mass, N: r.b - r.a, fps: r.fps }),
    motion(r) {
      const T = r.N / r.fps;
      const v = (2 * Math.PI * RADIUS_M) / T;
      return { T, v, F: centripetal(r.m, v) };
    },
    columns: [
      { label: 'Cách làm', get: (r) => (r.push > 0.7 ? 'Đẩy nhanh' : 'Đẩy chậm') + (r.nuts ? ', thêm 3 đai ốc' : '') },
      { label: 'm (kg)', get: (r) => r.m, digits: 3 },
      { label: 'r (m)', get: () => RADIUS_M, digits: 2 },
      { label: 'Số hình N', get: (r) => r.N, digits: 0, measured: true },
      { label: 'T (s)', get: (r) => lessons[4].motion(r).T, digits: 2, calc: true },
      { label: 'v = 2π·r ÷ T (m/s)', get: (r) => lessons[4].motion(r).v, digits: 2, calc: true },
      { label: 'F = m·v² ÷ r (N)', get: (r) => lessons[4].motion(r).F, digits: 3, calc: true },
    ],
    csv: ['trial', 'm_kg', 'r_m', 'frames', 'T_s', 'v_m_s', 'F_N'],
    plan: [
      { label: 'Đẩy chậm', match: (r) => r.push < 0.7 && !r.nuts, set: { rod: true, speed: 0.55, nuts: 0 } },
      { label: 'Đẩy nhanh', match: (r) => r.push > 0.7 && !r.nuts, set: { rod: true, speed: 0.9, nuts: 0 } },
      {
        label: 'Đẩy nhanh, thêm 3 đai ốc',
        match: (r) => r.push > 0.7 && r.nuts === 3,
        set: { rod: true, speed: 0.9, nuts: 3 },
      },
    ],
    check: {
      ask: (r) => `T = ${number(r.N / r.fps)} s, r = 0,15 m. Tính v = 2π·r ÷ T`,
      value: (r) => (2 * Math.PI * RADIUS_M) / (r.N / r.fps),
      digits: 2,
      unit: 'm/s',
    },
    chart: {
      x: (r) => lessons[4].motion(r).v ** 2,
      y: (r) => lessons[4].motion(r).F,
      xLabel: 'v² (m²/s²)',
      yLabel: 'F (N)',
      max: [1, 0.3],
      line: () => CART_KG / RADIUS_M,
      lineLabel: 'xe không, F = m·v² ÷ r',
    },
    analyse(rows) {
      const slow = rows.find((r) => r.push < 0.7 && !r.nuts);
      const fast = rows.find((r) => r.push > 0.7 && !r.nuts);
      if (!slow || !fast)
        return 'Hãy đo cả lượt đẩy chậm và đẩy nhanh, giữ nguyên số đai ốc, để thấy v ảnh hưởng tới F thế nào.';
      const a = lessons[4].motion(slow);
      const b = lessons[4].motion(fast);
      return `Tốc độ tăng ${number(b.v / a.v, 1)} lần thì lực cần có tăng ${number(b.F / a.F, 1)} lần, đúng bằng bình phương của tỉ số tốc độ. Điểm có thêm đai ốc nằm cao hơn đường kẻ vì xe nặng hơn cần lực lớn hơn.`;
    },
    conclude: {
      ask: 'Khi xe chạy nhanh gấp đôi trên cùng vòng tròn, lực hướng tâm cần có',
      options: ['tăng gấp 4', 'tăng gấp 2', 'không đổi'],
      answer: 0,
    },
    errors: [
      'Xe chậm dần nên chuyển động chỉ gần đúng là tròn đều.',
      'Đế bị xê dịch, bánh xe trượt ngang khi chạy nhanh.',
    ],
    exercises: [
      'Câu 1 và 2, tr. 123: so sánh dây kéo cái tẩy với que nối kéo xe.',
      'Câu c phần thảo luận, tr. 125: vì sao phải giảm tốc khi vào cung đường tròn?',
    ],
    model: `F được tính từ m, v và r, không đo trực tiếp. Mô hình giả định xe nặng ${number(CART_KG * 1000, 0)} g.`,
  },
  {
    id: 'dinh-luat-hooke',
    no: 6,
    name: 'Định luật Hooke',
    title: 'Thí nghiệm định luật Hooke',
    book: 'Bài 33',
    pages: 'tr. 128–130',
    sheet: 'Bảng 6',
    hook: 'Mỗi đai ốc kéo sợi thun dài thêm bao nhiêu?',
    question: 'Độ lớn của lực đàn hồi và độ biến dạng có mối quan hệ như thế nào?',
    source: 'Dựa theo hoạt động mục II.1, SGK tr. 129',
    equipment: ['Hộp kit dựng đứng', '1 sợi thun đo lực, 1 kim chỉ', '1 đinh ghim, 1 móc chữ S', '10 đai ốc'],
    theory: [
      '<b>Định luật Hooke:</b> trong giới hạn đàn hồi, độ lớn lực đàn hồi tỉ lệ thuận với độ biến dạng: F = k·|Δℓ|. Độ cứng k có đơn vị N/m.',
      `Sợi thun chỉ thẳng hẳn khi đã treo vật, nên lấy <b>mốc ở 2 đai ốc</b>. Từ mốc đó, lực tăng thêm ΔF = (n − 2)·m·g và ΔF = k·Δℓ.`,
    ],
    predict: {
      ask: 'Từ mốc 2 đai ốc, treo thêm 2 đai ốc thì sợi dài thêm khoảng 2 mm. Nếu treo thêm 4 đai ốc so với mốc, sợi sẽ dài thêm bao nhiêu?',
      options: ['Vẫn khoảng 2 mm', 'Khoảng 4 mm', 'Khoảng 8 mm'],
      answer: 1,
      right: 'Trong giới hạn đàn hồi, lực tăng thêm gấp đôi thì độ dãn tăng gấp đôi.',
    },
    assembly: [
      ['Dựng hộp trên cạnh dài', 'Quay mặt đáy về phía bạn. Số 0 của thước dọc nằm ngang điểm C.'],
      ['Ghim đinh và treo sợi thun', 'Ghim vào C, chừa thân đinh ra khoảng 1 cm. Treo sợi thun thẳng xuống.'],
      ['Gắn kim chỉ và móc', 'Móc chữ S vào vòng dưới, kim chỉ nằm sát dưới nút. Treo 2 đai ốc để sợi thẳng.'],
    ],
    initial: { n: 2 },
    controls: [{ key: 'n', type: 'nuts', label: 'Số đai ốc đang treo, n', min: 2, max: 10, step: 2 }],
    run: 'Mỗi lần treo thêm 2 đai ốc. Đợi sợi thun đứng yên rồi sang bước đo.',
    status: (s) => ({
      good: true,
      text:
        s.n === 2
          ? 'Đây là mốc ℓ₀. Đọc và ghi lại trước khi treo thêm.'
          : `Đang treo ${s.n} đai ốc, thêm ${s.n - 2} so với mốc.`,
    }),
    ready: () => true,
    reads: [
      {
        key: 'l',
        label: 'Đọc số ở đầu kim, chính xác đến nửa milimét',
        actual: (s) => hookeLength(s.n),
        max: 10,
        decimals: 2,
        unit: 'cm',
        step: 0.05,
        tolerance: 0.055,
        vertical: true,
      },
    ],
    record: (state, r) => ({ n: state.n, l: r.l }),
    base: (rows) => rows.find((r) => r.n === 2)?.l,
    single: 'n', // One row per value of n: recording again replaces the row.
    columns: [
      { label: 'n', get: (r) => r.n, digits: 0 },
      { label: 'ℓ (cm)', get: (r) => r.l, digits: 2, measured: true },
      {
        label: 'Δℓ = ℓ − ℓ<sub>0</sub> (mm)',
        get: (r, rows) => 10 * (r.l - lessons[5].base(rows)),
        digits: 1,
        calc: true,
      },
      { label: 'ΔF = (n − 2)·m·g (N)', get: (r) => (r.n - 2) * NUT_N, digits: 3, calc: true },
    ],
    csv: ['n', 'l_cm', 'delta_l_mm', 'delta_F_N'],
    plan: [2, 4, 6, 8, 10].map((n) => ({
      label: n === 2 ? '2 đai ốc, mốc ℓ<sub>0</sub>' : `${n} đai ốc`,
      match: (r) => r.n === n,
      set: { n },
    })),
    check: {
      pick: (rows) => (lessons[5].base(rows) ? rows.find((r) => r.n > 2) : null),
      missing: 'Cần mốc 2 đai ốc và ít nhất một lượt treo thêm.',
      ask: (r, rows) =>
        `ℓ<sub>0</sub> = ${number(lessons[5].base(rows))} cm, ℓ = ${number(r.l)} cm. Tính Δℓ ra milimét`,
      value: (r, rows) => 10 * (r.l - lessons[5].base(rows)),
      digits: 1,
      unit: 'mm',
    },
    chart: {
      x: (r, rows) => 10 * (r.l - lessons[5].base(rows)),
      y: (r) => (r.n - 2) * NUT_N,
      xLabel: 'Δℓ (mm)',
      yLabel: 'ΔF (N)',
      max: [10, 0.4],
      line: (rows) => slopeThroughOrigin(rows.map((r) => [10 * (r.l - lessons[5].base(rows)), (r.n - 2) * NUT_N])),
      lineLabel: 'đường thẳng qua gốc',
    },
    analyse(rows) {
      const l0 = lessons[5].base(rows);
      if (!l0) return 'Chưa có mốc ℓ₀. Hãy đo lượt 2 đai ốc trước.';
      const points = rows.filter((r) => r.n > 2).map((r) => [(r.l - l0) / 100, (r.n - 2) * NUT_N]);
      if (points.length < 2) return 'Đo thêm ít nhất hai lượt nữa để vẽ được đường thẳng.';
      return `Độ cứng của sợi thun k = ΔF ÷ Δℓ ≈ ${number(slopeThroughOrigin(points), 0)} N/m. Các điểm nằm gần một đường thẳng qua gốc, tức là ΔF tỉ lệ thuận với Δℓ.`;
    },
    conclude: {
      ask: 'Trong giới hạn đàn hồi, khi lực tăng thêm gấp đôi thì độ dãn thêm Δℓ',
      options: ['cũng tăng gấp đôi', 'tăng gấp bốn', 'không đổi'],
      answer: 0,
    },
    errors: [
      'Mỗi lần thêm 2 đai ốc sợi chỉ dài thêm khoảng 2 mm, nên đọc lệch nửa milimét đã gây sai số lớn.',
      'Cao su không hoàn toàn tuân theo định luật Hooke như lò xo.',
    ],
    exercises: [
      'Hoạt động 1, tr. 130: tính độ cứng; vì sao lò xo phải rất nhẹ so với vật treo?',
      'Hoạt động 2, tr. 130 (Hình 33.5): so sánh lò xo A, B, C.',
    ],
    model: 'Mô hình cho sợi thun dài thêm khoảng 1 mm với mỗi đai ốc, như sổ tay ghi nhận.',
  },
];
export const lessonById = (id) => lessons.find((lesson) => lesson.id === id);
export { balanceArm };

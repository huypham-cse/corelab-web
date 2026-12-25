// story.html: why CoreLab exists. The storyboard and the reasons behind it are in docs/ORIGIN-STORY.md.
import { doc, img } from './components.js';
import { articles, paper, report } from './origin-sources.mjs';
import { diagram } from '../lab/diagrams.js';

const percent = (value) => value.toLocaleString('vi-VN');
const day = (iso) => iso.split('-').reverse().map(Number).join('/');
const out = (url, label, about) =>
  `<a class="text-link" href="${url}" target="_blank" rel="noopener">${label}<span class="sr-only">: ${about} (mở tab mới)</span></a>`;
const still = (name, alt) => `<div class="o-still">${img(name, alt, '', 'loading="lazy"')}</div>`;

const chapters = [
  ['mo-dau', 'Chạm vào khoa học'],
  ['dieu-kien', 'Khi điều kiện chưa đồng đều'],
  ['tiet-hoc', 'Đằng sau những con số'],
  ['cau-hoi', 'Một câu hỏi'],
  ['uoc-mo', 'Điều chúng mình hướng tới'],
  ['bat-dau', 'Một cơ hội để bắt đầu'],
];
const header = `<a class="skip-link" href="#main">Đến nội dung chính</a><header class="o-header"><a class="brand" href="./index.html" aria-label="CoreLab, trang chủ">${img('emblem', '')}<span>CoreLab</span></a><p>Chạm vào khoa học</p><a class="o-skip" href="./index.html">Bỏ qua giới thiệu</a></header>`;
const plumb = `<nav class="plumb" aria-label="Các phần của câu chuyện"><i class="plumb-line" aria-hidden="true"></i><i class="plumb-nut" aria-hidden="true"></i>${chapters.map(([id, name], i) => `<a href="#${id}"${i ? '' : ' aria-current="step"'}><b>${i}</b><span>${name}</span></a>`).join('')}</nav>`;

const opening = `
<section class="o-scene o-open" id="mo-dau" data-scene="open" style="--beats:2">
 <div class="o-frame">
  <div class="o-slot" data-slot>
   <div class="sheet" aria-hidden="true"><p><b>6</b>Thí nghiệm định luật Hooke</p><small>9 / 12</small></div>
   <div class="o-figure" data-figure>${diagram('dinh-luat-hooke', { n: 6 })}</div>
   <button class="o-touch" type="button" data-touch><span>Chạm vào đây</span></button>
  </div>
  <div class="o-beat" data-beat="0" data-on>
   <h1><span>Có những điều</span> <span>không thể học</span> <span>chỉ bằng cách</span> <span><em>nhìn.</em></span></h1>
   <p class="o-cue"><a href="#nho-va-hieu">Cuộn để khám phá</a></p>
  </div>
  <div class="o-beat" data-beat="1" id="nho-va-hieu">
   <p class="o-formula" aria-label="F bằng k nhân delta l"><span aria-hidden="true">F = k·|Δℓ|</span></p>
   <p class="o-say">Một công thức có thể ghi nhớ. <br>Một định luật có thể học thuộc.</p>
   <p class="o-say strong">Nhưng để thật sự hiểu, ta cần được tự tay đặt câu hỏi, thử nghiệm và tìm ra câu trả lời.</p>
  </div>
 </div>
</section>`;

// One hundred squares, like the 1 × 1 cm grid on the box: a square is one percent of what schools need.
const share = report.levels.at(-1)[1];
const squares = Array.from({ length: 100 }, (_, i) => {
  const part = Math.min(1, Math.max(0, share - i));
  return part
    ? `<rect x="${i % 10}" y="${Math.floor(i / 10)}" width="${Number(part.toFixed(2))}" height="1" style="--i:${i}"/>`
    : '';
}).join('');
const gridLines = Array.from({ length: 11 }, (_, i) => `M${i} 0V10M0 ${i}H10`).join('');
const gridNumbers = Array.from({ length: 11 }, (_, i) =>
  [i && `<text x="-.22" y="${i + 0.12}" text-anchor="end">${i * 10}</text>`].filter(Boolean).join(''),
).join('');
const data = `
<section class="o-data" id="dieu-kien" aria-labelledby="data-title">
 <h2 id="data-title">Khi điều kiện <br>học tập chưa <em>đồng đều.</em></h2>
 <figure class="o-squares" data-watch>
  <svg viewBox="-1.05 -.35 11.5 10.7" role="img" aria-label="Lưới 100 ô vuông. 38,73 ô được tô, phần còn lại để trống.">
   <rect class="kraft" x="-1" y="-.3" width="11.4" height="10.6"/><rect class="paper" x="-.8" y="-.1" width="11" height="10.2"/>
   <g class="filled">${squares}</g><path class="lines" d="${gridLines}"/><g class="numbers">${gridNumbers}</g>
  </svg>
  <figcaption>100 ô là số thiết bị tối thiểu mà các trường cần có. Ô tô màu là phần đã có.</figcaption>
 </figure>
 <div class="o-number"><p class="o-big"><span class="sr-only">38,73%</span><span aria-hidden="true" data-count="${share}">${percent(share)}</span><i aria-hidden="true">%</i></p><p>Tỷ lệ đáp ứng nhu cầu thiết bị dạy học tối thiểu ở cấp THPT.</p></div>
 <div class="o-why">
  <p>Những bài học thực hành cần nhiều hơn một cuốn sách giáo khoa. Với một môn thực nghiệm như Vật lí, đọc về một hiện tượng và tự mình quan sát hiện tượng ấy là hai việc cách nhau rất xa.</p>
  <p>Khoảng trống này không nằm ở sự tò mò hay khả năng của học sinh. Nó nằm ở chỗ các bạn có gì trong tay để thử.</p>
 </div>
 <div class="o-levels" data-watch>
  <h3>Cùng báo cáo, theo từng cấp học</h3>
  <dl>${[...report.levels, ['Trung bình cả nước', report.average]].map(([name, value], i) => `<div${name === 'THPT' ? ' class="here"' : i === 4 ? ' class="all"' : ''}><dt>${name}</dt><dd><i style="--v:${value}" aria-hidden="true"></i><b>${percent(value)}%</b></dd></div>`).join('')}</dl>
  <div class="o-axis" aria-hidden="true">${[0, 25, 50, 75, 100].map((v) => `<span style="--v:${v}">${v}</span>`).join('')}</div>
  <p class="fine">50,63% là tỷ lệ đáp ứng nhu cầu thiết bị dạy học tối thiểu trung bình cả nước. Con số này trùng với số báo chí đã dẫn khi tổng kết năm học 2023–2024, nên đừng dùng nó để so sánh hai năm học. ${out(report.averageBefore, 'Xem bài đối chiếu', 'Pháp Luật TP.HCM, 19/8/2024')}</p>
 </div>
 <div class="o-source"><p><b>Nguồn.</b> ${report.publisher}, <cite>${report.title}</cite>, ngày ${day(report.date)}, ${report.where}. ${out(report.url, 'Mở báo cáo gốc', 'PDF, trang 33')}</p><p>Số liệu tính chung thiết bị của mọi môn học. Đây không phải tỷ lệ phòng thí nghiệm Vật lí, tỷ lệ trường học hay tỷ lệ học sinh, và không phải khảo sát của CoreLab.</p></div>
</section>`;

// Each card is the real article page; its headline is repeated as text because it gets small on a phone.
const clip = (id) => {
  const a = articles[id];
  return `<article class="clip clip-${id}"><i class="pin" aria-hidden="true"></i><a class="clip-shot" href="${a.url}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${img('press-' + id, '', '', 'loading="lazy"')}</a><div class="clip-text"><p class="clip-mast"><b>${a.publisher}</b><time datetime="${a.date}">${day(a.date)}</time></p><h3>${a.title}</h3><p>${a.summary}</p><p class="clip-link">${out(a.url, 'Đọc bài báo gốc', a.publisher)}</p></div></article>`;
};
const press = `
<section class="o-press" id="tiet-hoc" aria-labelledby="press-title">
 <div class="o-press-head"><h2 id="press-title">Đằng sau những con số là <em>những tiết học.</em></h2>
 <p>Năm bài báo dưới đây do các tòa soạn thực hiện độc lập và không viết về CoreLab. Tiêu đề giữ nguyên văn, phần tóm tắt là của chúng mình. Ảnh chụp trang báo ngày 25/12/2026, đã ẩn quảng cáo và cắt gọn.</p></div>
 <div class="o-wall" data-watch>
  ${clip('nld')}
  ${clip('giaoduc')}
  ${clip('vov')}
 </div>
 <h2 class="o-turn">Và những người <br><em>không ngồi chờ.</em></h2>
 <div class="o-wall o-makers" data-watch>
  ${clip('dantri')}
  ${clip('thoidai')}
 </div>
 <p class="o-paper"><b>Đọc thêm.</b> ${paper.author}, <cite>${paper.title}</cite>, ${paper.journal}. ${out(paper.url, 'Xem bài nghiên cứu', paper.title)}</p>
</section>`;

const things = [
  'Một chiếc hộp carton.',
  'Đai ốc và dây thun.',
  'Hai chiếc xe lăn bằng bìa.',
  'Một cuốn sổ tay 12 trang.',
];
const question = `
<section class="o-scene o-room" id="cau-hoi" data-scene="room" style="--beats:7" aria-labelledby="question">
 <div class="o-frame">
  <div class="o-slot" data-slot></div>
  <div class="o-beat" data-beat="0"><h2 id="question">Nếu một phòng thí nghiệm <em>không nhất thiết phải là một căn phòng?</em></h2></div>
  <div class="o-beat" data-beat="1">
   <p class="o-say">Ta vẫn quen hình dung nó như thế này. Có bảng, có bàn dài, có tủ dụng cụ.</p>
   ${still('room-lines', 'Bản vẽ nét một phòng thí nghiệm nhìn từ trên cao: bảng, năm bàn thí nghiệm và tủ dụng cụ')}
  </div>
  <div class="o-beat" data-beat="2">
   <p class="o-say strong">Nếu những món đồ quen thuộc cũng ghép được thành một bộ thí nghiệm?</p>
   <p class="o-say">Đó là câu hỏi mà CoreLab muốn tìm lời giải.</p>
   ${still('room-kit', 'Hộp kit CoreLab mở nắp, đặt đúng vị trí của căn phòng trong bản vẽ')}
  </div>
  <div class="o-beat o-things" data-beat="3 4 5 6">
   <h3>CoreLab ra đời từ một câu hỏi, <br>và từ những thứ thế này.</h3>
   <ul>${things.map((thing, i) => `<li data-thing="${i + 3}">${thing}</li>`).join('')}</ul>
   <p>Quan trọng nhất là cơ hội được tự tay thử.</p>
  </div>
 </div>
</section>`;

const mission = `
<section class="o-mission" id="uoc-mo" aria-labelledby="mission-title">
 <h2 id="mission-title">Mọi học sinh đều xứng đáng có cơ hội <em>tự tay khám phá khoa học.</em></h2>
 <p class="o-dream">Ước mơ khám phá không bắt đầu từ phòng thí nghiệm hiện đại. Nó bắt đầu từ một câu hỏi, và từ khoảnh khắc một học sinh tự tìm ra câu trả lời.</p>
 <dl>
  <div><dt>Đã có</dt><dd>Thiết kế bộ kit, sổ tay 12 trang và phòng thí nghiệm ảo với đủ sáu bài. Mở ra là dùng được, không cần tài khoản.</dd></div>
  <div><dt>Đang hướng tới</dt><dd>Những hộp kit thật đến được các lớp học còn thiếu điều kiện thực hành.</dd></div>
  <div><dt>Chưa có</dt><dd>Số liệu về lớp học đã nhận kit. Khi nào có số thật, chúng mình sẽ công bố. Trước đó, trang này không ghi con số nào.</dd></div>
 </dl>
 <p class="o-help">Bạn có thể góp sức bằng cách làm thử một bài rồi <a href="./contact.html">gửi nhận xét</a>, giới thiệu CoreLab với thầy cô dạy Vật lí, hoặc xem <a href="./fund.html">quỹ bộ kit</a> được ghi nhận thế nào.</p>
</section>`;

const ending = `
<section class="o-scene o-end" id="bat-dau" data-scene="end" style="--beats:1.6" aria-labelledby="end-title">
 <div class="o-frame">
  <div class="o-slot" data-slot>${still('kit-hero', 'Hộp kit thí nghiệm Vật Lí 10 của CoreLab đã đóng nắp')}</div>
  <div class="o-beat" data-on>
   <h2 id="end-title"><span>Một chiếc hộp nhỏ.</span> <span><em>Một cơ hội</em></span> <span><em>để bắt đầu.</em></span></h2>
   <p>CoreLab không thể giải quyết mọi khoảng cách trong giáo dục. Nhưng mỗi lần được tự tay khám phá đều có ý nghĩa, và đôi khi hành trình ấy bắt đầu từ những điều rất đơn giản.</p>
   <p class="actions"><a class="button" href="./index.html">Khám phá bộ kit CoreLab</a><a class="button button-quiet" href="./virtual-lab.html">Làm thử thí nghiệm</a></p>
   <p class="o-give"><a class="text-link" href="./donate.html">Đồng hành cùng CoreLab</a></p>
  </div>
 </div>
</section>`;

export const originPages = {
  'story.html': doc(
    'Chạm vào khoa học',
    'story.html',
    `<div class="origin"><div class="o-stage" aria-hidden="true"></div>${opening + data + press + question + mission + ending}</div>`,
    'class="origin-page"',
    {
      head: '<link rel="stylesheet" href="../src/styles/origin.css">',
      foot: false,
      header: header + plumb,
      about:
        'Vì sao có CoreLab: câu chuyện về điều kiện học thực hành, những người tự làm dụng cụ, và một phòng thí nghiệm nằm trong chiếc hộp carton.',
    },
  ),
};

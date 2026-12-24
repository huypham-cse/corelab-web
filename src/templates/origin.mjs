// story.html: why CoreLab exists. The storyboard and the reasons behind it are in docs/ORIGIN-STORY.md.
import { doc, experiments, img } from './components.js';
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
  ['thu-mot-lan', 'Bạn thử một lần nhé?'],
  ['ban-thi-nghiem', 'Từ màn hình đến bàn thí nghiệm'],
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

// Line drawings in the handbook's style, made for these previews. They are not pictures from the articles.
const art = (box, body) =>
  `<svg class="clip-art" viewBox="${box}" aria-hidden="true" fill="none" stroke="#14284b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ticks = (from, to, step, y, long = 5) => {
  let d = '';
  for (let x = from, i = 0; x <= to; x += step, i++) d += `M${x} ${y}v${i % long ? 6 : 12}`;
  return `<path d="${d}" stroke-width="1.4"/>`;
};
const drawings = {
  // The apparatus is only an outline.
  giaoduc: art(
    '0 0 320 150',
    `<g stroke-dasharray="7 7" stroke="#56637c"><circle cx="160" cy="16" r="6"/><path d="M160 22v42M50 64h220v24H50zM104 88v12M216 88v12M92 100h24v13H92zM92 113h24v13H92zM204 100h24v13h-24z"/></g>`,
  ),
  // A rail made from a plastic pipe held on a board by magnets, as the article describes.
  dantri: art(
    '0 0 520 270',
    `<rect x="8" y="8" width="504" height="236" fill="#fff" stroke="#8a5a22"/><path d="M8 48H512M8 88H512M8 128H512M8 168H512M8 208H512M48 8V244M88 8V244M128 8V244M168 8V244M208 8V244M248 8V244M288 8V244M328 8V244M368 8V244M408 8V244M448 8V244M488 8V244" stroke="#d5dfec" stroke-width="1.4"/><path d="M56 56C120 190 176 208 262 206S420 200 470 150" stroke="#8a5a22" stroke-width="21"/><path d="M56 56C120 190 176 208 262 206S420 200 470 150" stroke="#d8b283" stroke-width="16"/><g fill="#c8380f" stroke="#8c2408"><circle cx="93" cy="123" r="8"/><circle cx="262" cy="206" r="8"/><circle cx="430" cy="181" r="8"/></g><circle cx="73" cy="38" r="15" fill="#aeb9c8" stroke="#55627a"/><g stroke="#c8380f"><path d="M116 74c14 34 34 60 58 76" stroke-dasharray="2 9"/><path d="M160 150l16 2l-3-16"/></g><g stroke="#1e5aa8" stroke-dasharray="6 6" stroke-width="2"><path d="M88 38H492"/></g>`,
  ),
  // Damped oscillation on a board, one of the four sets in the article.
  thoidai: art(
    '0 0 420 200',
    `<path d="M30 100H404M30 14V186" /><path d="M396 94l9 6l-9 6M24 22l6-9l6 9"/><path d="${Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${30 + i * 2.95} ${(100 - 76 * Math.exp(-i / 46) * Math.cos(i / 6.1)).toFixed(1)}`).join('')}" stroke="#c8380f" stroke-width="4"/><path d="${Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${30 + i * 5.9} ${(100 - 76 * Math.exp(-i / 23)).toFixed(1)}`).join('')}" stroke="#1e5aa8" stroke-width="2" stroke-dasharray="6 7"/>${ticks(30, 400, 14.75, 100)}`,
  ),
};
const clip = (id, { extra = '', cls = '' } = {}) => {
  const a = articles[id];
  return `<article class="clip clip-${id} ${cls}"><i class="pin" aria-hidden="true"></i><p class="clip-mast"><b>${a.publisher}</b><time datetime="${a.date}">${day(a.date)}</time></p>${extra}<h3>${a.title}</h3><p>${a.summary}</p><p class="clip-link">${out(a.url, 'Đọc bài báo gốc', a.publisher)}</p></article>`;
};
const press = `
<section class="o-press" id="tiet-hoc" aria-labelledby="press-title">
 <div class="o-press-head"><h2 id="press-title">Đằng sau những con số là <em>những tiết học.</em></h2>
 <p>Năm bài báo dưới đây do các tòa soạn thực hiện độc lập và không viết về CoreLab. Tiêu đề giữ nguyên văn, phần tóm tắt và hình vẽ là của chúng mình.</p></div>
 <div class="o-wall" data-watch>
  ${clip('nld')}
  ${clip('giaoduc', { extra: drawings.giaoduc })}
  ${clip('vov', { extra: '<p class="clip-figure"><b>54,3%</b><span>trung bình cả nước, tính đến năm học 2023–2024. Đây là kỳ số liệu khác với báo cáo ở trên.</span></p>' })}
 </div>
 <h2 class="o-turn">Và những người <br><em>không ngồi chờ.</em></h2>
 <div class="o-wall o-makers" data-watch>
  ${clip('dantri', { extra: drawings.dantri })}
  ${clip('thoidai', { extra: drawings.thoidai })}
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
</section>
<section class="o-six" aria-labelledby="six-title">
 <h2 id="six-title">Một chiếc hộp. <br><em>Sáu thí nghiệm.</em></h2>
 <p class="o-six-text">Tất cả thuộc phần cơ học lớp 10, theo sách Vật lí 10 bộ Kết nối tri thức. Sổ tay đi kèm dày 12 trang, chỉ từng bước lắp, đo và ghi số liệu.</p>
 <ol>${experiments.map((e, i) => `<li><b>${i + 1}</b><a href="./simulation.html?bai=${e.id}">${e.name}</a><span>${e.hook}</span><small>${e.book}</small>${e.icon}</li>`).join('')}</ol>
</section>`;

const trial = `
<section class="o-scene o-try" id="thu-mot-lan" data-scene="try" aria-labelledby="try-title">
 <div class="o-frame">
  <div class="o-slot" data-slot>
   <div class="o-figure" data-figure>${diagram('dinh-luat-hooke', { n: 4 })
     .replace('viewBox="0 0 640 420"', 'viewBox="232 168 176 146"')
     .replace(/aria-label="[^"]*"/, 'aria-label="Sợi thun treo đai ốc cạnh thước dọc, phóng to quanh kim chỉ"')}</div>
   <p class="o-guess" data-guess-line aria-hidden="true"><span></span></p>
   <p class="o-was" data-was-line aria-hidden="true" hidden><span>Lúc đầu 7,60</span></p>
  </div>
  <div class="o-panel">
   <h2 id="try-title">Bạn thử một lần nhé?</h2>
   <p class="o-ask">Sợi thun đang treo hai đai ốc, kim chỉ ở vạch 7,60 cm. Treo thêm hai chiếc nữa, kim sẽ dừng ở đâu?</p>
   <div class="o-step"><label for="guess">Kéo vạch đỏ đến chỗ bạn đoán</label><div class="ruler-input" style="--ticks:20"><input id="guess" type="range" min="7.6" max="8.6" step="0.05" value="8.2" aria-valuetext="8,20 cm"></div><output for="guess" data-guess>8,20 cm</output></div>
   <div class="o-hang"><p id="hang-label">Rồi chạm để treo từng chiếc</p><div role="group" aria-labelledby="hang-label"><button type="button" data-add="1" aria-pressed="false" aria-label="Treo đai ốc thứ ba"></button><button type="button" data-add="2" aria-pressed="false" aria-label="Treo đai ốc thứ tư"></button></div><button class="o-reset" type="button" data-reset hidden>Làm lại</button></div>
   <div class="o-result" role="status" data-result></div>
   <p class="fine">Số đo mô phỏng, dùng cùng mô hình với <a class="text-link" href="./simulation.html?bai=dinh-luat-hooke">bài định luật Hooke</a>.</p>
  </div>
 </div>
</section>`;

const bridge = `
<section class="o-bridge" id="ban-thi-nghiem" aria-labelledby="bridge-title">
 <h2 id="bridge-title">Từ màn hình <br>đến <em>bàn thí nghiệm.</em></h2>
 <figure class="b-paper"><div>${diagram('moment-luc', { n1: 2, d1: 3, n2: 1, d2: 5.75 })}</div><figcaption>Hình trong sổ tay</figcaption></figure>
 <p class="b-one">Không phải bạn nào cũng có ngay một bộ dụng cụ trong tay. Vì vậy chúng mình làm phòng thí nghiệm trực tuyến, để ai cũng có thể bắt đầu lắp, đo và tìm hiểu.</p>
 <figure class="b-screen">${img('lab-screen', 'Màn hình bài moment lực trong phòng thí nghiệm ảo của CoreLab', '', 'loading="lazy"')}<figcaption>Phòng thí nghiệm ảo, đang chạy</figcaption></figure>
 <p class="b-two">Nhưng màn hình không phải là <em>điểm kết thúc.</em></p>
 <figure class="b-kit">${img('moment-luc', 'Thí nghiệm moment lực dựng trên hộp kit: thước treo giữa bảng đo, đai ốc ở hai bên', '', 'loading="lazy"')}<figcaption>Bộ kit, dựng bằng mô hình 3D. Chưa phải ảnh chụp.</figcaption></figure>
 <div class="b-three"><p>Trên máy, bạn đoán, đo, sai thì làm lại ngay. Trên bàn, bạn còn gặp những thứ máy không có: sợi dây hơi lệch, bàn tay hơi run, chiếc thước phải chỉnh mãi mới nằm ngang.</p><p>Hai cách học bổ sung cho nhau. Bản trực tuyến không thay thế phòng thực hành, và chúng mình cũng không muốn nó thay thế.</p></div>
</section>`;

const mission = `
<section class="o-mission" aria-labelledby="mission-title">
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
    `<div class="origin"><div class="o-stage" aria-hidden="true"></div>${opening + data + press + question + trial + bridge + mission + ending}</div>`,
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

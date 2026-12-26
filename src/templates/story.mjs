import { doc, experiments, img } from './components.js';
import { diagram } from '../lab/diagrams.js';
import { introScript } from '../lib/intro.js';

export const storyPages = {};
const chapter = (index, body, { cls = '', image = '' } = {}) =>
  `<article class="chapter ${cls}" data-chapter="${index}" data-state="${index ? 'next' : 'on'}"><div class="chapter-text">${body}</div>${image}</article>`;
const still = (name, alt, extra = 'loading="lazy"') => `<div class="chapter-still">${img(name, alt, '', extra)}</div>`;

// Scroll positions of the chapters and experiments, in hundredths of the viewport height.
const stops = [0, 95, 190, 285, 385, 470, 525, 580, 635, 690, 745, 800];

const kitStory = `
<section class="kit-story" id="hop-kit" aria-label="Mở hộp kit CoreLab">
 <div class="story-frame">
  <div class="stage"></div>
  ${chapter(
    0,
    `<h1><span>Phòng thí nghiệm</span> <span>nằm trong</span> <span>một chiếc <em>hộp.</em></span></h1>
    <p class="journey-place"><a class="journey" href="./story.html"><span>Theo dõi hành trình CoreLab</span></a></p>
    <p>Các vật dụng đơn giản, phù hợp cho học sinh lớp 10 tự lắp ráp.</p>
    <p class="actions"><a class="button" href="./virtual-lab.html">Làm thử trên máy</a><a class="button button-quiet" href="./donate.html">Ủng hộ bộ kit</a></p>`,
    {
      cls: 'opening',
      image: still(
        'kit-hero',
        'Hộp kit thí nghiệm Vật Lí 10 của CoreLab, kích thước 30 × 20 × 5 cm',
        'fetchpriority="high"',
      ),
    },
  )}
  ${chapter(
    1,
    `<h2>Mở nắp là thấy sổ tay.</h2>
    <p>12 trang, phần lý thuyết theo SGK Vật lí 10 bộ Kết nối tri thức. Mỗi thí nghiệm có một câu hỏi, sáu bước làm và một bảng số liệu để tự điền.</p>
    <p>Có checklist các vật dụng trong bộ kit để tránh bị thất lạc.</p>`,
    { image: still('kit-open', 'Hộp kit mở nắp, sổ tay nằm trên cùng') },
  )}
  ${chapter(
    2,
    `<h2>Toàn đồ dùng <em>quen thuộc.</em></h2>
    <dl class="counts"><div><dt>xe lăn bìa carton</dt><dd>2</dd></div><div><dt>đai ốc M8</dt><dd>10</dd></div><div><dt>dây thun</dt><dd>6</dd></div><div><dt>đinh ghim</dt><dd>6</dd></div><div><dt>kẹp giấy</dt><dd>4</dd></div><div><dt>thước nhựa 20 cm</dt><dd>1</dd></div><div><dt>tâm quay từ nắp chai</dt><dd>1</dd></div></dl>
    <p>Còn que nối, dải đo, kim chỉ và băng gai. Hỏng món nào cũng dễ tìm thay.</p>`,
    {
      cls: 'right',
      image: still(
        'kit-inside',
        'Bên trong hộp: hai xe lăn, tâm quay, que, bút lông, túi B, túi C, thước nhựa và dải đo',
      ),
    },
  )}
  ${chapter(
    3,
    `<h2>Ba lớp, xếp vừa một hộp cao 5 cm.</h2>
    <p>Tấm nền in thước 0 đến 28 cm nằm dưới cùng. Dụng cụ xếp một lớp ở giữa. Sổ tay gập đôi đậy lên trên.</p>`,
    { image: still('kit-layers', 'Ba lớp của hộp kit tách rời: tấm nền, dụng cụ, sổ tay') },
  )}
  ${chapter(
    4,
    `<h2>Dựng hộp lên <em>là có bảng đo.</em></h2>
    <p>Mặt đáy dán lưới ô vuông 1 × 1 cm và thước dọc chia đến milimét. Ghim một đinh vào điểm C là treo được thí nghiệm đầu tiên.</p>`,
    { cls: 'board', image: still('kit-board', 'Hộp kit dựng trên cạnh dài, mặt đáy là bảng kẻ vạch') },
  )}
  ${chapter(
    5,
    `<h2>Một hộp, sáu thí nghiệm.</h2>
    <ol class="contents">${experiments
      .map(
        (e, i) =>
          `<li data-experiment="${e.id}"${i ? '' : ' data-on'}><button type="button"><b>${i + 1}</b><span>${e.name}</span><small>${e.book}</small></button><div><strong>${e.name}, ${e.book}</strong><p>${e.hook}</p><a href="./simulation.html?bai=${e.id}">Làm thí nghiệm này</a></div>${still(e.id, e.alt)}</li>`,
      )
      .join('')}</ol>`,
    { cls: 'six' },
  )}
  <nav class="story-ruler" aria-label="Các phần của hộp kit"><i data-needle></i>${['Hộp kit', 'Mở nắp', 'Đồ bên trong', 'Ba lớp', 'Bảng đo', 'Sáu thí nghiệm'].map((name, i) => `<a href="#phan-${i}"${i ? '' : ' aria-current="step"'}><b>${i}</b><span>${name}</span></a>`).join('')}</nav>
 </div>
 ${stops.map((top, i) => `<span class="story-stop" style="--top:${top}"${i < 6 ? ` id="phan-${i}"` : ''}></span>`).join('')}
</section>`;

const reading = `
<section class="reading-band" id="doc-so" aria-labelledby="reading-title">
 <div class="reading-board" data-reading-board aria-hidden="true">${img('reading-2', '', '', 'loading="lazy"')}</div>
 <div class="reading-head">
  <h2 id="reading-title">Treo thêm hai đai ốc. <br>Sợi thun dài ra <em>bao nhiêu?</em></h2>
  <p>Đây là thước dọc trên bảng đo, phóng to và xoay ngang. Chạm vào đai ốc để treo, rồi đọc số ở đầu kim.</p>
 </div>
 <div class="reading-foot">
  <div class="hang" role="group" aria-label="Số đai ốc đang treo">${Array.from({ length: 10 }, (_, i) => `<button type="button" data-nut="${i + 1}" aria-pressed="${i < 2}" aria-label="Treo ${Math.max(2, i + 1)} đai ốc"></button>`).join('')}<p><b data-count>2</b> đai ốc</p></div>
  <p class="length" role="status"><span>ℓ =</span> <b data-length>7,60</b> <span>cm</span></p>
  <p class="delta" data-delta>Đây là mốc. Hãy treo thêm.</p>
 </div>
 <div class="big-ruler" data-big-ruler><svg aria-hidden="true"></svg><div class="big-delta" aria-hidden="true"><b></b></div><div class="big-needle" aria-hidden="true"></div></div>
</section>`;

const paper = `
<section class="paper-screen" aria-labelledby="paper-title">
 <div class="paper-text">
  <h2 id="paper-title">Làm thử thí nghiệm <br>trên mô hình 3D.</h2>
  <p>Phòng thí nghiệm ảo dùng đúng bảng đo, đúng số đai ốc và đúng Bảng 1 đến Bảng 6 của sổ tay. Kéo vạch đỏ để đi từ trang giấy ra mô hình 3D.</p>
  <p>Chưa có hộp kit, bạn vẫn làm được đủ các bước. Có rồi thì xem trước cách đo.</p>
  <p class="actions"><a class="button" href="./virtual-lab.html">Vào phòng thí nghiệm ảo</a></p>
 </div>
 <figure class="wipe" data-wipe style="--cut:36%"><div class="wipe-3d">${img('board-front', 'Mô hình 3D thí nghiệm định luật Hooke, nhìn thẳng', '', 'loading="lazy"')}</div><div class="wipe-paper" aria-hidden="true">${diagram('dinh-luat-hooke', { n: 6 })}</div><i aria-hidden="true"></i><input type="range" min="0" max="100" value="36" aria-label="So sánh hình trong sổ tay với mô hình 3D"><figcaption><span>Hình sổ tay</span><span>Mô hình 3D</span></figcaption></figure>
</section>`;

const mission = `
<section class="mission" id="su-menh" aria-labelledby="mission-title">
 <h2 id="mission-title">Học Vật lí bằng cách <em>tự tay làm.</em></h2>
 <div class="track" data-track><div class="track-stage" aria-hidden="true"></div><p>Kéo một xe rồi thả tay. <button type="button">Đẩy xe 1</button></p></div>
 <div class="mission-body">
  <p class="lead">CoreLab là dự án cộng đồng OPC 2026. Chúng mình muốn học sinh nào cũng được tự tay làm thí nghiệm, dù trường có phòng thực hành hay không.</p>
  <dl>
   <div><dt>Với học sinh</dt><dd>Tự lắp, tự đo, sai thì tháo ra làm lại. Số liệu trong phiếu là số của chính bạn.</dd></div>
   <div><dt>Với giáo viên</dt><dd>Mỗi thí nghiệm ghi rõ phần lý thuyết nằm ở bài nào, trang nào trong SGK, có sẵn nguyên nhân sai số và câu hỏi để thảo luận.</dd></div>
   <div><dt>Với người ủng hộ</dt><dd>Khoản góp dùng để làm bộ kit cho lớp học. Tổng quỹ chỉ tính những khoản đã xác nhận với ngân hàng.</dd></div>
  </dl>
 </div>
 <ul class="lid-row" aria-label="Sáu thí nghiệm in trên nắp hộp">${experiments.map((e) => `<li><a href="./simulation.html?bai=${e.id}">${e.icon}<span>${e.name}</span></a></li>`).join('')}</ul>
</section>`;

const giving = `
<section class="giving" aria-labelledby="giving-title">
 <h2 id="giving-title">Góp một hộp <br>cho một lớp học.</h2>
 <p class="giving-key">Hộp nét vẽ còn đang chờ người góp. <span>Rê chuột qua để xem khi hộp đã thành thật.</span></p>
 <div class="giving-card"><div class="giving-total" data-fund><p>Đã xác nhận với ngân hàng tới lúc này</p><p class="money" data-fund-total>…</p><p data-fund-note role="status">Đang tải số liệu quỹ</p></div>
 <p class="actions"><a class="button button-warm" href="./donate.html">Ủng hộ bộ kit</a><a class="text-link" href="./fund.html">Xem quỹ được ghi nhận thế nào</a></p></div>
 <div class="giving-field" data-lamp>${img('class-boxes', '', '', 'loading="lazy"')}${img('class-boxes-given', '', '', 'loading="lazy"')}</div>
</section>`;

storyPages['index.html'] = doc(
  'Bộ kit thí nghiệm Vật lí 10',
  'index.html',
  kitStory + reading + paper + mission + giving,
  'class="home"',
  {
    head: `<script>${introScript}</script><style>@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style><link rel="preload" as="image" href="./assets/web/kit-hero.webp" type="image/webp">`,
  },
);

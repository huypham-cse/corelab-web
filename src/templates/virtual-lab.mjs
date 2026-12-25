import { doc, experiments, img } from './components.js';

export const labPages = {};
labPages['virtual-lab.html'] = doc(
  'Phòng thí nghiệm ảo',
  'virtual-lab.html',
  `<header class="lab-cover"><h1>Phòng <br>thí nghiệm <em>ảo</em></h1><div><p class="lead">Cùng bộ kit, cùng bảng đo, cùng phiếu số liệu với sổ tay. Bạn dự đoán, lắp, đo rồi tự rút ra kết luận.</p><p>Mỗi bài khoảng 15 đến 20 phút. Không cần tài khoản, phiếu được giữ trên trình duyệt của bạn.</p></div></header>
 <ol class="lab-index">${experiments
   .map(
     (e, i) =>
       `<li><a href="./simulation.html?bai=${e.id}"><span class="lab-index-image">${img(e.id, e.alt, '', i < 2 ? '' : 'loading="lazy"')}</span><span class="lab-index-no">${i + 1}</span><span class="lab-index-text"><b>${e.name}</b><strong>${e.hook}</strong><small>Lý thuyết: ${e.book}, ${e.pages}</small><em data-progress="${e.id}" hidden></em></span></a></li>`,
   )
   .join('')}</ol>
 <section class="lab-more" aria-labelledby="more-title"><h2 id="more-title">Ngoài sổ tay</h2><p><a href="./newton.html">Định luật II Newton</a>Thay đổi lực và khối lượng của xe động lực lí tưởng, 15 phút.</p><p><a href="./experiment-standard.html">Quy chuẩn thí nghiệm</a>Dành cho giáo viên và người muốn soạn thêm bài.</p></section>`,
);
labPages['simulation.html'] = doc(
  'Thí nghiệm',
  'virtual-lab.html',
  `<section class="lab" id="lab" data-flat="true">
  <header class="lab-banner"><span class="lab-number" data-lab="number">6</span><div><h1 data-lab="title">Thí nghiệm</h1><p data-lab="meta">Lý thuyết: SGK Vật lí 10</p></div><label class="lab-picker"><span>Đổi bài</span><select data-lab="picker"></select></label></header>
  <nav aria-label="Các bước thí nghiệm" class="lab-steps"><ol data-lab="steps"></ol></nav>
  <div class="lab-desk">
   <div class="lab-scene"><div class="stage" data-lab="stage" data-labels="true"></div><div class="lab-sketch" data-lab="sketch"></div>
    <div class="lab-views"><div data-lab="views" role="group" aria-label="Góc nhìn"><button type="button" data-view="angle" aria-pressed="true">Nghiêng</button><button type="button" data-view="front" aria-pressed="false">Chính diện</button><button type="button" data-view="near" aria-pressed="false">Gần</button><button type="button" data-lab="labels" aria-pressed="true">Chú thích</button></div><button type="button" data-lab="mode" aria-pressed="false">Hình sổ tay</button></div>
   </div>
   <div class="lab-panel" data-lab="panel"><p>Đang mở bài thí nghiệm…</p><noscript><p>Hãy bật JavaScript để làm thí nghiệm. Nội dung từng bài có trong sổ tay CoreLab.</p></noscript></div>
  </div>
  <section class="lab-sheet" aria-labelledby="sheet-title"><div class="lab-sheet-head"><h2 id="sheet-title" data-lab="sheet-name">Phiếu số liệu</h2><div><button type="button" class="button button-small button-quiet" data-lab="csv" disabled>Tải CSV</button><button type="button" class="button button-small button-quiet" data-lab="clear" disabled>Làm mới phiếu</button></div></div>
   <div class="table-scroll" tabindex="0" role="region" aria-label="Phiếu số liệu, cuộn ngang được"><table data-lab="table"></table></div>
   <p class="fine" data-lab="empty">Phiếu đang trống. Số liệu bạn ghi ở bước Đo đạc sẽ nằm ở đây.</p>
   <p class="fine">Số liệu lấy từ mô phỏng. <span data-lab="model"></span> Số đo trên hộp kit thật sẽ khác đôi chút.</p>
  </section>
  <p class="sr-only" data-lab="live" aria-live="polite"></p>
  <dialog data-lab="confirm" class="confirm" aria-labelledby="confirm-title"><form method="dialog"><h2 id="confirm-title">Xóa hết số liệu của bài này?</h2><p>Dự đoán, các lượt đo và nhận xét trên trình duyệt này sẽ mất. Phiếu đã lưu vào tài khoản vẫn còn.</p><div class="actions"><button class="button" value="no">Giữ lại</button><button class="button button-quiet" value="yes">Xóa và làm lại</button></div></form></dialog>
 </section>`,
  'class="lab-page"',
);

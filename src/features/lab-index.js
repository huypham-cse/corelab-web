// Progress of the six worksheets kept in this browser, shown on virtual-lab.html.
import { done, lessonById } from '../lab/lessons.js';

export function initLabIndex() {
  for (const node of document.querySelectorAll('[data-progress]')) {
    let sheet;
    try {
      sheet = JSON.parse(localStorage.getItem('corelab-phieu-' + node.dataset.progress));
    } catch {
      continue;
    }
    if (!sheet?.rows?.length) continue;
    const lesson = lessonById(node.dataset.progress);
    const measured = done(lesson, sheet.rows).filter(Boolean).length;
    node.textContent =
      measured === lesson.plan.length ? 'Đã đo đủ phiếu số liệu' : `Đã đo ${measured} trên ${lesson.plan.length} lượt`;
    node.hidden = false;
  }
}

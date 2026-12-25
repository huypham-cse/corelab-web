// Progress of the six worksheets kept in this browser, shown on virtual-lab.html.
import { done, lessonById } from '../lab/lessons.js';

export function initLabIndex() {
  for (const node of document.querySelectorAll('[data-progress]')) {
    const lesson = lessonById(node.dataset.progress);
    const card = node.closest('a');
    card.style.setProperty('--runs', lesson.plan.length);
    let sheet;
    try {
      sheet = JSON.parse(localStorage.getItem('corelab-phieu-' + node.dataset.progress));
    } catch {
      continue;
    }
    if (!sheet?.rows?.length) continue;
    const measured = done(lesson, sheet.rows).filter(Boolean).length;
    node.textContent =
      measured === lesson.plan.length ? 'Đã đo đủ phiếu số liệu' : `Đã đo ${measured} trên ${lesson.plan.length} lượt`;
    card.style.setProperty('--at', measured / lesson.plan.length);
    node.hidden = false;
  }
}

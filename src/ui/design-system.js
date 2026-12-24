// themes.html: colour copying, sample buttons and the page finder.
import { $, $$ } from '../lib/dom.js';
import { toast } from './toast.js';

let filter = 'all';
function filterPages() {
  const query = $('#library-search').value.trim().toLocaleLowerCase('vi');
  let count = 0;
  $$('.page-library > a').forEach((link) => {
    const matches = filter === 'all' || link.dataset.category === filter;
    link.hidden = !(matches && link.textContent.toLocaleLowerCase('vi').includes(query));
    if (!link.hidden) count++;
  });
  $('#library-empty').hidden = count > 0;
}

export function initDesignSystem() {
  if (!$('.page-library')) return;
  $$('[data-copy]').forEach((button) =>
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        toast('Đã sao chép ' + button.dataset.copy);
      } catch {
        toast('Mã màu: ' + button.dataset.copy);
      }
    }),
  );
  $$('[data-demo-toast]').forEach((button) =>
    button.addEventListener('click', () => toast('Đây là nút mẫu, chưa gắn với thao tác nào.')),
  );
  $$('[data-filter]').forEach((button) =>
    button.addEventListener('click', () => {
      filter = button.dataset.filter;
      $$('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === button)));
      filterPages();
    }),
  );
  $('#library-search').addEventListener('input', filterPages);
}

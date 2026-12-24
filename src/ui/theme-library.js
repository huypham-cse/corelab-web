import { $, $$ } from '../lib/dom.js';
import { readStorage, saveStorage } from '../lib/storage.js';
import { toast } from './toast.js';

const themeIds = ['original', 'midnight', 'warm'];
function applyTheme(id, persist = false) {
  if (!themeIds.includes(id)) id = 'original';
  document.documentElement.dataset.theme = id;
  if (persist) saveStorage('corelab-theme', id, localStorage);
  $$('[data-theme-card]').forEach((card) => {
    const selected = card.dataset.themeCard === id;
    card.dataset.selected = String(selected);
    const b = $('button', card);
    b.textContent = selected ? 'Đang sử dụng ✓' : 'Áp dụng theme';
    b.setAttribute('aria-pressed', String(selected));
  });
  if ($('#theme-status'))
    $('#theme-status').textContent =
      `Đang dùng: ${id === 'original' ? 'CoreLab Original' : id === 'midnight' ? 'Ocean Lab' : 'Paper & Copper'}.`;
}

let filter = 'all';
function filterPages() {
  const query = ($('#library-search')?.value || '').toLocaleLowerCase('vi');
  let count = 0;
  $$('.page-library>a').forEach((a) => {
    a.hidden = !(
      (filter === 'all' || a.dataset.category === filter) &&
      a.textContent.toLocaleLowerCase('vi').includes(query)
    );
    if (!a.hidden) count++;
  });
  if ($('#library-empty')) $('#library-empty').hidden = count > 0;
}

// The saved theme applies to every page. The remaining handlers only find elements on themes.html.
export function initThemes() {
  applyTheme(readStorage('corelab-theme', 'original', localStorage));
  $$('[data-apply-theme]').forEach((button) =>
    button.addEventListener('click', () => applyTheme(button.dataset.applyTheme, true)),
  );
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
  $$('[data-demo-toast]').forEach((b) =>
    b.addEventListener('click', () => toast('Đây là nút mẫu trong thư viện CoreLab.')),
  );
  $$('[data-filter]').forEach((b) =>
    b.addEventListener('click', () => {
      filter = b.dataset.filter;
      $$('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      filterPages();
    }),
  );
  $('#library-search')?.addEventListener('input', filterPages);
}

// Registry of every generated page. Keys are the public file names, so treat them as permanent URLs.
import { accountPages } from './account.mjs';
import { authPages } from './auth.mjs';
import { doc } from './components.js';
import { contactPages } from './contact.mjs';
import { donate } from './donate.mjs';
import { newton, standard } from './newton.mjs';
import { fund, story } from './story.mjs';
import { themePages } from './theme-library.mjs';
import { labPages } from './virtual-lab.mjs';

const pages = {
  'newton.html': doc('Thí nghiệm Newton', 'virtual-lab.html', newton),
  'experiment-standard.html': doc('Quy chuẩn thí nghiệm', 'virtual-lab.html', standard),
  'index.html': doc('Trang chủ', 'index.html', story),
  'fund.html': doc('Quỹ CoreLab', 'fund.html', fund),
  ...contactPages,
  ...accountPages,
  ...labPages,
  ...authPages,
  ...themePages,
};
// The step URLs predate the single checkout and stay available for old links.
for (const name of ['donate', 'donate-information', 'donate-payment', 'donate-confirm']) {
  pages[name + '.html'] = doc('Ủng hộ CoreLab', 'fund.html', donate);
}
export default pages;

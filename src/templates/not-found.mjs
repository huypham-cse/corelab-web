// GitHub Pages shows 404.html for every unknown address, at any depth, so its links start from the site root.
import { doc, img, nav } from './components.js';

const root = `<base href="/corelab-web/"><script>if(!location.pathname.startsWith('/corelab-web/'))document.querySelector('base').href='/'</script>`;
export const notFoundPages = {
  '404.html': doc(
    'Không tìm thấy trang này',
    '',
    `<section class="not-found"><div><h1>Không tìm thấy trang này</h1><p class="lead">Địa chỉ có thể bị gõ nhầm hoặc trang đã đổi tên.</p><p class="actions"><a class="button" href="./index.html">Về trang chủ</a><a class="button button-quiet" href="./virtual-lab.html">Vào phòng thí nghiệm ảo</a></p></div>${img('kit-open', '')}</section>`,
    '',
    { header: nav().replace(/<a class="skip-link".*?<\/a>/, '') }, // "#main" would resolve against <base>.
  ).replace('<meta charset="UTF-8">', `<meta charset="UTF-8">${root}`),
};

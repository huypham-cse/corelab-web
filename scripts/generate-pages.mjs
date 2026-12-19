import { writeFileSync, mkdirSync } from 'node:fs';
import { format } from 'prettier';
import pages from '../src/templates/pages.mjs';
mkdirSync('web', { recursive: true });
for (const [name, content] of Object.entries(pages)) {
  writeFileSync('web/' + name, await format(content, { parser: 'html', printWidth: 120 }));
}
console.log('Generated ' + Object.keys(pages).length + ' HTML pages in web/.');

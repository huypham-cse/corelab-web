// Registry of every generated page. Keys are the public file names, so treat them as permanent URLs.
import { accountPages } from './account.mjs';
import { authPages } from './auth.mjs';
import { contactPages } from './contact.mjs';
import { designPages } from './design-system.mjs';
import { donatePages } from './donate.mjs';
import { fundPages } from './fund.mjs';
import { newtonPages } from './newton.mjs';
import { notFoundPages } from './not-found.mjs';
import { originPages } from './origin.mjs';
import { storyPages } from './story.mjs';
import { labPages } from './virtual-lab.mjs';

export default {
  ...storyPages,
  ...originPages,
  ...labPages,
  ...newtonPages,
  ...fundPages,
  ...donatePages,
  ...contactPages,
  ...accountPages,
  ...authPages,
  ...designPages,
  ...notFoundPages,
};

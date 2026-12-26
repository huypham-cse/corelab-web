// Entry point for every page. Modules do nothing when their markup is absent. Forms are ready at once;
// what only one kind of page needs is loaded there.
import '@fontsource-variable/montserrat';
import './styles/main.css';
import './styles/home.css';
import './styles/lab.css';
import './styles/pages.css';
import { initDesignSystem } from './ui/design-system.js';
import { initEffects } from './ui/effects.js';
import { initPasswordToggles, initValidation } from './ui/forms.js';
import { initMenu } from './ui/menu.js';
import { initPolicyDialog } from './ui/policy-dialog.js';
import { initAuth } from './features/auth.js';
import { initContact } from './features/contact.js';
import { initFund } from './features/fund.js';
import { initHome } from './features/home.js';
import { initNewton } from './features/newton.js';

initMenu();
initValidation();
initPasswordToggles();
initAuth();
initContact();
initDesignSystem();
initPolicyDialog();
initHome();
initEffects();
initFund();
initNewton();

const onDemand = {
  '[data-protected]': () => import('./features/account.js').then((module) => module.initAccount()),
  '[data-progress]': () => import('./features/lab-index.js').then((module) => module.initLabIndex()),
  '#live-donation': () => import('./features/live-donations.js').then((module) => module.initLiveDonations()),
  '#lab': () => import('./lab/lab.js').then((module) => module.initLab()),
  '.origin': () => import('./features/origin.js').then((module) => module.initOrigin()),
};
for (const [selector, load] of Object.entries(onDemand))
  if (document.querySelector(selector)) load().catch(console.error);

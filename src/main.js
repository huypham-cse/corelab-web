// Entry point for every page: loads styles, then starts each module. Modules do nothing when their markup is absent.
// Style order is part of the design. Later files override earlier ones; see docs/UI-UX.md before reordering.
import './styles/story.css';
import './styles/newton.css';
import './styles/donate.css';
import '@fontsource-variable/montserrat';
import '@fontsource/be-vietnam-pro/200.css';
import '@fontsource/be-vietnam-pro/300.css';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import './styles/main.css';
import './styles/refinements.css';
import './styles/responsive.css';
import { $ } from './lib/dom.js';
import { readStorage, saveStorage } from './lib/storage.js';
import { supabase } from './lib/supabase.js';
import { initPasswordToggles } from './ui/forms.js';
import { initMenu } from './ui/menu.js';
import { initMotion } from './ui/motion.js';
import { initPolicyDialog } from './ui/policy-dialog.js';
import { initThemes } from './ui/theme-library.js';
import { toast } from './ui/toast.js';
import { initAccount } from './features/account.js';
import { initAuth } from './features/auth.js';
import { initContact } from './features/contact.js';
import { initLiveDonations } from './features/live-donations.js';
import { initNewton } from './features/newton.js';
import { initStory } from './features/story.js';
import { initVirtualLab } from './features/virtual-lab.js';

initMenu();
initPasswordToggles();
initAuth();
initAccount();
initContact();
initThemes();
initPolicyDialog();
initVirtualLab();
if ($('#physics-canvas'))
  import('./features/physics.js').then(({ initPhysics }) => initPhysics({ readStorage, saveStorage, toast }));
initMotion();
initStory();
initNewton(supabase);
initLiveDonations(supabase).catch(console.error);

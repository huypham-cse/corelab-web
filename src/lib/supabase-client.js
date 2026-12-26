// Built once, on first use: import it through backend() in supabase.js.
import { createClient } from '@supabase/supabase-js';
import { createAuthService } from './auth-core.js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
      })
    : null;
const configuredSite = import.meta.env.VITE_SITE_URL;
const base = configuredSite || new URL('./', window.location.href).href;
export const auth = createAuthService(supabase, base.endsWith('/') ? base : base + '/');

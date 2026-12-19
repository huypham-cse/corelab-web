import { createClient } from '@supabase/supabase-js';
import { createAuthService } from './auth-core.js';
import { projectConfig } from './project-config.js';
const url = import.meta.env.VITE_SUPABASE_URL || projectConfig.url;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || projectConfig.publishableKey;
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
      })
    : null;
const configuredSite = import.meta.env.VITE_SITE_URL;
const base = configuredSite || new URL('./', window.location.href).href;
export const auth = createAuthService(supabase, base.endsWith('/') ? base : base + '/');

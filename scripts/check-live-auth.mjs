import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { projectConfig } from '../src/lib/project-config.js';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd(), 'VITE_');
const config = {
  url: process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL || projectConfig.url,
  key: process.env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || projectConfig.publishableKey,
};

// Read-only smoke checks. Does not create accounts or send email.
const client = createClient(config.url, config.key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const response = await fetch(`${config.url}/auth/v1/settings`, {
  headers: { apikey: config.key },
});
assert.equal(response.status, 200);
const settings = await response.json();
assert.equal(settings.external.email, true);
assert.equal(settings.disable_signup, false);
const login = await client.auth.signInWithPassword({
  email: 'corelab-qa@example.com',
  password: 'intentionally-invalid-test-password',
});
assert.equal(login.error?.code, 'invalid_credentials');
for (const table of ['profiles', 'lab_sessions', 'contact_messages']) {
  const { error } = await client.from(table).select('*').limit(1);
  assert.equal(error?.code, '42501', `Anonymous access must be denied: ${table}`);
}
console.log(`Email confirmation is ${settings.mailer_autoconfirm ? 'off' : 'on'}.`);
console.log('PASS: live Auth settings, invalid login rejection, anonymous access denied on all user tables.');

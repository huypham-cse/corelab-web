import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { projectConfig } from '../src/project-config.js';

// Read-only smoke checks. Does not create accounts or send email.
const client = createClient(projectConfig.url, projectConfig.publishableKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const response = await fetch(`${projectConfig.url}/auth/v1/settings`, {
  headers: { apikey: projectConfig.publishableKey },
});
assert.equal(response.status, 200);
const settings = await response.json();
assert.equal(settings.external.email, true);
assert.equal(settings.disable_signup, false);
assert.equal(settings.mailer_autoconfirm, false);
const login = await client.auth.signInWithPassword({
  email: 'corelab-qa@example.com',
  password: 'intentionally-invalid-test-password',
});
assert.equal(login.error?.code, 'invalid_credentials');
for (const table of ['profiles', 'lab_sessions', 'contact_messages']) {
  const { error } = await client.from(table).select('*').limit(1);
  assert.equal(error?.code, '42501', `Anonymous access must be denied: ${table}`);
}
console.log('PASS: live Auth settings, invalid login rejection, anonymous access denied on all user tables.');

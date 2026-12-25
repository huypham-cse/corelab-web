import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthService, validateRegistration, safeNext, authError } from '../src/lib/auth-core.js';
const input = {
  fullName: '  Nguyen An  ',
  username: 'nguyen_an',
  email: 'an@example.com',
  password: 'ExamplePassword123!',
  confirmation: 'ExamplePassword123!',
};
test('registration validates names, username, email and matching passwords before the request', () => {
  assert.equal(validateRegistration(input).fullName, 'Nguyen An');
  for (const patch of [
    { fullName: 'A' },
    { username: '../wrong' },
    { email: 'bad' },
    { password: 'short' },
    { confirmation: 'mismatch' },
  ])
    assert.throws(() => validateRegistration({ ...input, ...patch }));
});
test('return destinations stay inside the application', () => {
  assert.equal(safeNext('history.html'), 'history.html');
  assert.equal(safeNext('simulation.html?bai=moment-luc'), 'simulation.html?bai=moment-luc');
  for (const url of [
    'https://example.org',
    '//example.org',
    'javascript:alert(1)',
    '../foo',
    'account.html?redirect=https://example.org',
    'simulation.html?bai=moment-luc&next=//example.org',
  ])
    assert.equal(safeNext(url), 'account.html');
});
test('register sends only supported fields to Supabase and uses same-site verification callback', async () => {
  let sent;
  const client = {
    auth: {
      signUp: async (args) => {
        sent = args;
        return { data: { user: { id: 'id' }, session: null }, error: null };
      },
    },
  };
  const result = await createAuthService(client, 'https://corelab.example/').register(input);
  assert.equal(result.session, null);
  assert.deepEqual(sent.options, {
    emailRedirectTo: 'https://corelab.example/auth-callback.html',
    data: { full_name: 'Nguyen An', username: 'nguyen_an' },
  });
  assert.equal(sent.password, input.password);
  assert.equal(sent.confirmation, undefined);
});
test('Supabase authentication failures propagate without reporting success', async () => {
  const expected = { code: 'invalid_credentials', message: 'Invalid login credentials' };
  const service = createAuthService(
    { auth: { signInWithPassword: async () => ({ data: { user: null }, error: expected }) } },
    'https://corelab.example/',
  );
  await assert.rejects(service.login(input.email, input.password), (e) => e === expected);
  assert.equal(authError(expected), 'Email hoặc mật khẩu chưa đúng.');
});
test('unconfigured service never simulates a logged-in user', async () => {
  const service = createAuthService(null, 'http://localhost/');
  assert.equal(await service.user(), null);
  await assert.rejects(service.login(input.email, input.password), /Chưa kết nối/);
});
test('password reset redirects to the recovery form and requires matching new passwords', async () => {
  let request;
  let changed = 0;
  const service = createAuthService(
    {
      auth: {
        resetPasswordForEmail: async (...args) => {
          request = args;
          return { data: {}, error: null };
        },
        updateUser: async () => {
          changed++;
          return { data: {}, error: null };
        },
      },
    },
    'https://corelab.example/sub/',
  );
  await service.reset('an@example.com');
  assert.deepEqual(request, ['an@example.com', { redirectTo: 'https://corelab.example/sub/reset-password.html' }]);
  await assert.rejects(service.updatePassword('longenough', 'different'));
  assert.equal(changed, 0);
  await service.updatePassword(input.password, input.password);
  assert.equal(changed, 1);
});
test('registering a confirmed email is reported instead of promising a confirmation email', async () => {
  const client = { auth: { signUp: async () => ({ data: { user: { identities: [] }, session: null }, error: null }) } };
  await assert.rejects(createAuthService(client, 'https://corelab.example/').register(input), {
    code: 'user_already_exists',
  });
});
test('email delivery failures are explained', () => {
  const generic = authError({ code: 'something_else', message: 'x' });
  for (const error of [
    { code: 'email_address_not_authorized', message: 'Email address not authorized' },
    { code: 'over_email_send_rate_limit', message: 'email rate limit exceeded' },
    { code: 'unexpected_failure', message: 'Error sending confirmation email' },
  ])
    assert.notEqual(authError(error), generic);
});
test('a new confirmation email returns to the same site', async () => {
  let request;
  const client = { auth: { resend: async (args) => ((request = args), { data: {}, error: null }) } };
  await createAuthService(client, 'https://corelab.example/sub/').resendConfirmation(' an@example.com ');
  assert.deepEqual(request, {
    type: 'signup',
    email: 'an@example.com',
    options: { emailRedirectTo: 'https://corelab.example/sub/auth-callback.html' },
  });
});
test('a taken username is explained although Supabase hides the reason', () => {
  assert.match(
    authError({ code: 'unexpected_failure', status: 500, message: 'Database error saving new user' }),
    /Tên tài khoản/,
  );
});

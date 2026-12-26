import { createClient } from 'npm:@supabase/supabase-js@2.120.1';
import { transferNote } from './note.mjs';

const env = (key: string) => Deno.env.get(key) ?? '';
const allowed = env('CORELAB_SITE_ORIGINS')
  .split(',')
  .map((item) => item.trim());
const account = {
  bin: env('CORELAB_BANK_BIN'),
  account: env('CORELAB_BANK_ACCOUNT'),
  name: env('CORELAB_BANK_NAME'),
  // Without SePay the code still moves money, and a person confirms each transfer from the bank statement.
  auto: !!env('SEPAY_WEBHOOK_KEY'),
};
const enabled =
  env('CORELAB_DONATIONS_ENABLED') === 'true' &&
  /^\d{6}$/.test(account.bin) &&
  /^[A-Z0-9]{5,19}$/.test(account.account) &&
  !!account.name;
// Until the account is set and donations are enabled, donations wait and the checkout shows a trial code.
const bank = enabled ? account : null;
const url = env('SUPABASE_URL');
// Supabase retires the service_role key in 2027; projects with the new keys have SUPABASE_SECRET_KEYS.
const secret = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default || env('SUPABASE_SERVICE_ROLE_KEY');
const admin = createClient(url, secret);
const fields = 'id,code,amount,paid_at';

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  if (!origin || !allowed.includes(origin)) return new Response(null, { status: 403 });
  const headers = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  };
  const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply({}, 405);
  let input;
  try {
    const raw = await req.text();
    if (raw.length > 4096) return reply({}, 413);
    input = JSON.parse(raw);
  } catch {
    return reply({}, 400);
  }
  if (input?.action === 'ready') return reply({ enabled });
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(String(input?.id ?? ''))) return reply({}, 400);
  if (input.action === 'status') {
    const { data, error } = await admin.from('donation_intents').select(fields).eq('id', input.id).maybeSingle();
    if (error || !data) return reply({}, error ? 500 : 404);
    return reply({ ...data, bank });
  }
  if (input.action !== 'create') return reply({}, 400);
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  if (
    !Number.isInteger(input.amount) ||
    input.amount < 1000 ||
    input.amount > 1000000000 ||
    name.length < 2 ||
    name.length > 120 ||
    message.length > 100 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )
    return reply({}, 400);
  const existing = await admin.from('donation_intents').select(fields).eq('id', input.id).maybeSingle();
  if (existing.error) return reply({}, 500);
  if (existing.data) return reply({ ...existing.data, bank });
  const quota = await admin.rpc('take_corelab_quota', { p_scope: 'donation:all', p_limit: 1000 });
  if (quota.error || !quota.data) return reply({}, quota.error ? 503 : 429);
  const bearer = req.headers.get('authorization')?.replace(/^Bearer /i, '');
  const auth = bearer?.split('.').length === 3 ? await admin.auth.getUser(bearer) : null;
  const now = Date.now();
  // Another donation may hold the same second; the note then takes the next free one.
  for (let i = 0; i < 10; i++) {
    const { data, error } = await admin
      .from('donation_intents')
      .insert({
        id: input.id,
        code: transferNote({ name, message, time: now + i * 1000 }),
        amount: input.amount,
        donor_name: name,
        email,
        message: message || null,
        anonymous: input.anonymous === true,
        user_id: auth?.data.user?.id ?? null,
      })
      .select(fields)
      .single();
    if (data) return reply({ ...data, bank });
    if (error?.code !== '23505') return reply({}, 500);
    const previous = await admin.from('donation_intents').select(fields).eq('id', input.id).maybeSingle();
    if (previous.data) return reply({ ...previous.data, bank });
  }
  return reply({}, 503);
});

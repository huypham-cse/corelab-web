import { createClient } from 'npm:@supabase/supabase-js@2.120.1';
import { verifyCassoSignature } from './signature.mjs';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const key = Deno.env.get('CASSO_WEBHOOK_KEY') ?? '';
const account = Deno.env.get('CORELAB_BANK_ACCOUNT');
const bank = Deno.env.get('CORELAB_CASSO_BANK_ABBREVIATION')?.toUpperCase();

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const signature = req.headers.get('X-Casso-Signature');
  if (!key || !account || !bank || !signature) return new Response(null, { status: 401 });
  let payload;
  try {
    const body = await req.text();
    if (body.length > 16384) return new Response(null, { status: 413 });
    payload = JSON.parse(body);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!verifyCassoSignature(signature, payload, key)) return new Response(null, { status: 401 });

  const transaction = payload?.data;
  if (payload?.error !== 0 || !transaction || Array.isArray(transaction) || typeof transaction !== 'object') {
    return new Response(null, { status: 400 });
  }
  // BIDV reports only transfers into a virtual account, which Casso names in its own field.
  const receivers = [transaction.accountNumber, transaction.virtualAccountNumber];
  if (!receivers.includes(account) || transaction.bankAbbreviation?.toUpperCase() !== bank) {
    return Response.json({ success: true });
  }
  const id = transaction.id;
  const amount = transaction.amount;
  const { description } = transaction;
  if (
    typeof description !== 'string' ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    !Number.isInteger(amount) ||
    amount < 1000 ||
    amount > 1000000000
  ) {
    return Response.json({ success: true });
  }

  const { error } = await admin.rpc('confirm_corelab_transfer', {
    p_description: description,
    p_amount: amount,
    p_casso_id: String(id),
  });
  if (error) return new Response(null, { status: 503 });
  return Response.json({ success: true });
});

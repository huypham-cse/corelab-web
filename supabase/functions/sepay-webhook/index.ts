import { createClient } from 'npm:@supabase/supabase-js@2.120.1';
import { cleanKey, keyMark, sepaySigned, skipReason } from './event.mjs';

// Supabase retires the service_role key in 2027; projects with the new keys have SUPABASE_SECRET_KEYS.
const secret =
  JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const admin = createClient(Deno.env.get('SUPABASE_URL')!, secret);
const key = cleanKey(Deno.env.get('SEPAY_WEBHOOK_KEY'));
const account = Deno.env.get('CORELAB_BANK_ACCOUNT');

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const body = await req.text();
  if (body.length > 16384) return new Response(null, { status: 413 });
  const signature = req.headers.get('X-SePay-Signature');
  if (!sepaySigned(signature, req.headers.get('X-SePay-Timestamp'), body, key)) {
    const reason = !key
      ? 'SEPAY_WEBHOOK_KEY is not set'
      : signature
        ? `the signature does not match SEPAY_WEBHOOK_KEY (${keyMark(key)})`
        : 'no signature, choose HMAC-SHA256 in SePay';
    console.warn(`SePay call refused: ${reason}`);
    return new Response(null, { status: 401 });
  }
  let event;
  try {
    event = JSON.parse(body);
  } catch {
    // The signature is right, so SePay is set to send a form instead of JSON.
    console.warn('SePay call refused: the body is not JSON, choose application/json in SePay');
    return new Response(null, { status: 400 });
  }

  // SePay counts only this exact answer as delivered. No donor data in the log.
  const done = (text: string) => {
    console.log(`SePay transaction ${event?.id}: ${text}`);
    return Response.json({ success: true });
  };
  const reason = skipReason(event, account);
  if (reason) return done(`skipped, ${reason}`);
  // A donation is paid once, so a repeated event does not count twice.
  const { data, error } = await admin.rpc('confirm_corelab_transfer', {
    p_description: event.content,
    p_amount: event.transferAmount,
    // The column keeps its first name because its migration is applied.
    p_casso_id: `sepay:${event.id}`,
  });
  if (error) {
    console.error(`SePay transaction ${event.id}: not saved, ${error.message}`);
    return new Response(null, { status: 503 });
  }
  return done(
    data ? 'confirmed a donation' : 'skipped, no waiting donation has this amount and note, or it is confirmed',
  );
});

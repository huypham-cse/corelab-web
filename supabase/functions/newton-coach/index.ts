import { createClient } from 'npm:@supabase/supabase-js@2.120.1';

const env = (key: string) => Deno.env.get(key) ?? '';
// Supabase retires the service_role key in 2027; projects with the new keys have SUPABASE_SECRET_KEYS.
const secret = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default || env('SUPABASE_SERVICE_ROLE_KEY');
const admin = createClient(env('SUPABASE_URL'), secret);
const allowed = env('CORELAB_SITE_ORIGINS')
  .split(',')
  .map((value) => value.trim());
const key = env('OPENAI_API_KEY');
const model = env('OPENAI_MODEL');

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
  const reply = (status: number, body: object = {}) => Response.json(body, { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply(405);
  if (!key || !model) return reply(503);
  const bearer = req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!bearer) return reply(401);
  const {
    data: { user },
  } = await admin.auth.getUser(bearer);
  if (!user || user.is_anonymous) return reply(401);

  let input;
  try {
    const body = await req.text();
    if (body.length > 2048) return reply(413);
    input = JSON.parse(body);
  } catch {
    return reply(400);
  }
  if (!Array.isArray(input?.runs) || input.runs.length < 1 || input.runs.length > 2) return reply(400);
  const runs = [];
  for (const run of input.runs) {
    const force = run?.force;
    const mass = run?.mass;
    if (!Number.isInteger(force) || force < 0 || force > 12 || !Number.isInteger(mass) || mass < 1 || mass > 6)
      return reply(400);
    runs.push({ force, mass, acceleration: force / mass });
  }
  for (const [scope, limit] of [
    ['newton:' + user.id, 15],
    ['newton:all', 250],
  ] as const) {
    const { data, error } = await admin.rpc('take_corelab_quota', { p_scope: scope, p_limit: limit });
    if (error || !data) return reply(error ? 503 : 429);
  }

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        model,
        store: false,
        max_output_tokens: 300,
        instructions:
          'Bạn là gia sư Vật lý THPT. Viết tối đa 2 câu tiếng Việt. Dùng số liệu đã tính, hỏi một câu giúp học sinh xác định biến cần giữ cố định hoặc đề xuất một lượt thử. Chỉ dùng F tổng hợp tính bằng N, m tính bằng kg, a tính bằng m/s². Không thêm số liệu hoặc nói đây là đo đạc thực.',
        input: JSON.stringify(runs),
      }),
    });
    if (!response.ok) return reply(502);
    const { output } = await response.json();
    const hint = output
      ?.find((item: { type: string }) => item.type === 'message')
      ?.content?.find((part: { type: string }) => part.type === 'output_text')
      ?.text?.trim();
    return typeof hint === 'string' && hint.length <= 950 ? reply(200, { hint }) : reply(502);
  } catch {
    return reply(502);
  }
});

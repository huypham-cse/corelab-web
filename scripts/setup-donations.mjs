// Connects the site to its Supabase project and turns on real donations: node scripts/setup-donations.mjs
// Works on an empty project: tables, both functions, the settings in supabase/.env.donations (not in Git),
// sign-in addresses, and the public key in .env. Safe to run again after changing any of them.
import { spawnSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { cleanKey, keyMark } from '../supabase/functions/sepay-webhook/event.mjs';

const file = 'supabase/.env.donations';
const project = 'qmcjdkrmwzlkrydpifbl';
const url = `https://${project}.supabase.co`;
const stop = (message) => {
  console.error('\nDỪNG LẠI: ' + message);
  process.exit(1);
};
const run = (args, capture) =>
  spawnSync(`npx --yes supabase@3.8.0 ${args}`, {
    shell: true,
    encoding: 'utf8',
    stdio: capture ? ['inherit', 'pipe', 'pipe'] : 'inherit',
  });
function supabase(args) {
  if (run(args).status !== 0) stop(`lệnh "supabase ${args}" bị lỗi, các bước sau chưa chạy.`);
}
// Never print the captured output: the key list can hold secret keys.
function list(args) {
  try {
    return JSON.parse(run(`${args} --output json`, true).stdout);
  } catch {
    return [];
  }
}

let settings;
try {
  settings = parseEnv(readFileSync(file, 'utf8'));
} catch {
  stop(`không đọc được ${file}. Hãy chép file này từ thư mục cũ sang.`);
}
if (
  !/^\d{6}$/.test(settings.CORELAB_BANK_BIN ?? '') ||
  !/^[A-Z0-9]{5,19}$/.test(settings.CORELAB_BANK_ACCOUNT ?? '') ||
  !settings.CORELAB_BANK_NAME ||
  !settings.CORELAB_SITE_ORIGINS
)
  stop(`${file} thiếu hoặc sai thông tin tài khoản nhận.`);

const sepayKey = cleanKey(settings.SEPAY_WEBHOOK_KEY);
if ('SEPAY_WEBHOOK_KEY' in settings && !sepayKey)
  stop(
    `SEPAY_WEBHOOK_KEY trong ${file} đang trống. Hãy dán Secret Key của SePay vào, hoặc xóa dòng đó nếu không dùng SePay.`,
  );

console.log('1/6 Đăng nhập Supabase');
const signedIn = () => list('projects list').some((item) => [item.id, item.ref].includes(project));
if (!signedIn()) {
  supabase('login');
  if (!signedIn())
    stop(
      `tài khoản vừa đăng nhập không có dự án ${project}. Hãy đăng xuất ở supabase.com, đăng nhập bằng tài khoản đã tạo dự án rồi chạy lại.`,
    );
}
supabase(`link --project-ref ${project}`);

console.log('\n2/6 Lấy khóa công khai cho trang web');
const key = list('projects api-keys')
  .map((item) => item.api_key)
  .find((value) => /^sb_publishable_[\w-]+$/.test(value));
if (!key) stop('dự án chưa có khóa công khai (publishable key). Hãy tạo ở Settings, API Keys rồi chạy lại.');
const values = { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key };
writeFileSync(
  '.env',
  readFileSync('.env', 'utf8').replace(/^(VITE_SUPABASE_\w+)=.*$/gm, (line, name) =>
    name in values ? `${name}=${values[name]}` : line,
  ),
);

console.log('\n3/6 Tạo các bảng dữ liệu còn thiếu');
supabase('db push --remote --yes');

console.log('\n4/6 Đưa hai hàm nhận khoản góp lên');
supabase('functions deploy corelab-donate sepay-webhook --use-api --yes');

console.log('\n5/6 Lưu cấu hình tài khoản nhận');
supabase(`secrets set --env-file ${file} --yes`);

console.log('\n6/6 Khai báo địa chỉ trang web cho phần đăng nhập');
// Donations work without this one, so a failure here must not hide the check below.
const addresses = run('config push --yes').status === 0;

const post = (path, body, headers) =>
  fetch(url + path, {
    method: 'POST',
    headers: { apikey: key, 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  }).catch(() => null);
const donate = (body) =>
  post('/functions/v1/corelab-donate', body, { origin: settings.CORELAB_SITE_ORIGINS.split(',')[0].trim() });
const expected = settings.CORELAB_DONATIONS_ENABLED === 'true';
// An empty event signed like SePay's: 200 means that the server has the same key as the file. It changes no donation.
async function sepayReady() {
  if (!sepayKey) return true;
  const time = Math.floor(Date.now() / 1000);
  const sign = createHmac('sha256', sepayKey).update(`${time}.{}`);
  const headers = { 'x-sepay-signature': `sha256=${sign.digest('hex')}`, 'x-sepay-timestamp': `${time}` };
  return (await post('/functions/v1/sepay-webhook', {}, headers))?.status === 200;
}
// New settings can take a few seconds to reach the function.
for (let i = 0; i < 6; i++) {
  await new Promise((resolve) => setTimeout(resolve, 5000));
  const ready = await (await donate({ action: 'ready' }))?.json().catch(() => null);
  // An unknown donation answers 404 only when the function can read the table.
  const table = (await donate({ action: 'status', id: randomUUID() }))?.status === 404;
  const site = (await post('/rest/v1/rpc/corelab_fund_total', {}))?.ok;
  if (ready?.enabled === expected && table && site && (await sepayReady())) {
    console.log(`\nXONG. Mã QR ${expected ? 'chuyển tiền thật đã bật' : 'đang ở chế độ thử'}.`);
    console.log(
      `Tiền góp vào tài khoản có 4 ký tự cuối ${settings.CORELAB_BANK_ACCOUNT.slice(-4)}. ${sepayKey ? `SePay tự xác nhận. Key SePay: ${keyMark(sepayKey)}.` : 'Chưa nối SePay, cần xác nhận tay.'}`,
    );
    if (!addresses) console.log('Riêng bước 6/6 bị lỗi: đăng ký và đặt lại mật khẩu có thể chưa chạy đúng.');
    process.exit(0);
  }
}
stop('đã cài xong nhưng máy chủ chưa trả lời đúng. Hãy chạy lại lệnh này sau một phút.');

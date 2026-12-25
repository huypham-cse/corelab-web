// Turns on real donations: node scripts/setup-donations.mjs
// Signs in to Supabase in the browser, then updates the database, both functions and the settings in
// supabase/.env.donations, which stays out of Git. Safe to run again after changing that file.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const file = 'supabase/.env.donations';
const project = 'tmpxlcfgoxirvrjwakxh';
const migration = '20261225030000';
const stop = (message) => {
  console.error('\nDỪNG LẠI: ' + message);
  process.exit(1);
};
function supabase(args, capture = false) {
  const run = spawnSync(`npx --yes supabase@3.8.0 ${args}`, {
    shell: true,
    encoding: 'utf8',
    stdio: capture ? ['inherit', 'pipe', 'pipe'] : 'inherit',
  });
  const output = (run.stdout ?? '') + (run.stderr ?? '');
  if (run.status !== 0) stop(`lệnh "supabase ${args}" bị lỗi, các bước sau chưa chạy.\n${output}`);
  return output;
}

let settings;
try {
  settings = parseEnv(readFileSync(file, 'utf8'));
} catch {
  stop(`không đọc được ${file}.`);
}
if (
  !/^\d{6}$/.test(settings.CORELAB_BANK_BIN ?? '') ||
  !/^[A-Z0-9]{5,19}$/.test(settings.CORELAB_BANK_ACCOUNT ?? '') ||
  !settings.CORELAB_BANK_NAME ||
  !settings.CORELAB_SITE_ORIGINS
)
  stop(`${file} thiếu hoặc sai thông tin tài khoản nhận.`);

console.log('1/4 Đăng nhập Supabase');
supabase('login');
supabase(`link --project-ref ${project}`);

console.log('\n2/4 Cập nhật cơ sở dữ liệu');
const pending = new Set(supabase('db push --remote --dry-run', true).match(/\b\d{14}(?=_)/g));
if ([...pending].some((version) => version !== migration))
  stop('Supabase báo thiếu cả các bản cập nhật cũ. Chưa có gì bị thay đổi, hãy gửi dòng này cho Claude.');
if (pending.has(migration)) supabase('db push --remote --yes');

console.log('\n3/4 Đưa hai hàm nhận khoản góp lên');
supabase('functions deploy corelab-donate casso-webhook --use-api --yes');

console.log('\n4/4 Lưu cấu hình tài khoản nhận');
supabase(`secrets set --env-file ${file} --yes`);

// New settings can take a few seconds to reach the function.
const expected = settings.CORELAB_DONATIONS_ENABLED === 'true';
for (let i = 0; i < 6; i++) {
  await new Promise((resolve) => setTimeout(resolve, 5000));
  const answer = await fetch(`https://${project}.supabase.co/functions/v1/corelab-donate`, {
    method: 'POST',
    headers: { origin: settings.CORELAB_SITE_ORIGINS.split(',')[0].trim(), 'content-type': 'application/json' },
    body: '{"action":"ready"}',
  })
    .then((response) => response.json())
    .catch(() => null);
  if (answer?.enabled === expected) {
    console.log(`\nXONG. Mã QR ${expected ? 'chuyển tiền thật đã bật' : 'đang ở chế độ thử'}.`);
    process.exit(0);
  }
}
stop('đã cài xong nhưng chưa thấy hàm trả lời đúng. Hãy chạy lại lệnh này sau một phút.');

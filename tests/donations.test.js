import test from 'node:test';
import assert from 'node:assert/strict';
import { transferNote } from '../supabase/functions/corelab-donate/note.mjs';
import { crc16, vietQr } from '../src/lib/vietqr.js';

const time = Date.UTC(2026, 11, 24, 17, 5, 9); // 00:05:09 on 25 December in Vietnam

test('transfer note holds the name, Vietnam time and message without accents', () => {
  assert.equal(transferNote({ name: ' Đỗ Thị  Ánh ', time }), 'DOTHIANH-00050925122026');
  assert.equal(
    transferNote({ name: 'Nguyễn Văn An', message: 'Lớp 10A1 - chúc vui!', time }),
    'NGUYENVANAN-00050925122026-LOP 10A1 CHUC VUI',
  );
  const long = transferNote({ name: 'Nguyễn Hoàng '.repeat(5), message: 'chúc các bạn '.repeat(7), time });
  assert.ok(long.length <= 50, long);
  for (const note of [long, transferNote({ name: '李明', message: '🎉', time })])
    assert.match(note, /^[A-Z0-9]{2,22}-\d{14}(-[A-Z0-9 ]+)?$/);
});

test('VietQR text matches a published example', () => {
  assert.equal(crc16('123456789'), '29B1');
  assert.equal(
    vietQr({ bin: '970423', account: 'mynamebvh', amount: 50000, note: 'test' }),
    '00020101021238530010A000000727012300069704230109mynamebvh0208QRIBFTTA53037045405500005802VN62080804test6304AB76',
  );
});

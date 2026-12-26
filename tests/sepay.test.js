import { createHmac } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanKey, sepaySigned, skipReason } from '../supabase/functions/sepay-webhook/event.mjs';

const key = 'local-test-fixture';

test('SePay is accepted only with the HMAC of the exact body and time', () => {
  // SePay writes accents as \uXXXX, which a parsed and rewritten body would lose.
  const body = '{"id":1,"content":"Nguy\\u1ec5n"}';
  const sign = (text, secret = key) => 'sha256=' + createHmac('sha256', secret).update(text).digest('hex');
  const good = sign(`1798218000.${body}`);
  assert.equal(sepaySigned(good, '1798218000', body, key), true);
  assert.equal(sepaySigned(good, '1798218001', body, key), false);
  assert.equal(sepaySigned(good, '1798218000', body + ' ', key), false);
  assert.equal(sepaySigned(good, '1798218000', body, 'another-test-fixture'), false);
  assert.equal(sepaySigned(good, null, body, key), false);
  assert.equal(sepaySigned(null, '1798218000', body, key), false);
  assert.equal(sepaySigned(sign(`1.${body}`, ''), '1', body, ''), false);
  assert.equal(cleanKey(' \ufeffabc\u200b\r\n'), 'abc');
});

test('A SePay event counts only as money into the donation account', () => {
  // The example of SePay's documentation.
  const event = {
    id: 92704,
    gateway: 'Vietcombank',
    transactionDate: '2024-07-02 11:08:33',
    accountNumber: '1017588888',
    subAccount: '',
    code: 'SEVN63DC8E5C',
    content: 'SEVN63DC8E5C chuyen tien',
    transferType: 'in',
    description: 'NGUYEN VAN A chuyen tien',
    transferAmount: 5000000,
    accumulated: 105000000,
    referenceCode: 'FT24012345678',
  };
  assert.equal(skipReason(event, '1017588888'), '');
  assert.equal(skipReason({ ...event, subAccount: 'va0001' }, 'VA0001'), '');
  assert.match(skipReason(event, '1017588889'), /^account: got …8888, empty, expected …8889$/);
  // The empty subAccount must not match a missing setting.
  for (const account of ['', undefined]) assert.match(skipReason(event, account), /^account/);
  for (const change of [
    { transferType: 'out' },
    { id: 0 },
    { id: '1' },
    { transferAmount: 999 },
    { transferAmount: 1000.5 },
    { transferAmount: '5000' },
    { content: null },
  ])
    assert.notEqual(skipReason({ ...event, ...change }, '1017588888'), '', JSON.stringify(change));
  for (const other of [null, [], {}, 5]) assert.notEqual(skipReason(other, '1017588888'), '');
});

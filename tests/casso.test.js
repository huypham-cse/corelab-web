import { createHmac } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyCassoSignature } from '../supabase/functions/casso-webhook/signature.mjs';

test('Casso V2 accepts canonical envelopes and rejects changed data or headers', () => {
  const key = 'local-test-fixture';
  const timestamp = '1734924830020';
  const payload = { error: 0, data: { id: 1234, amount: 50000 } };
  const canonical = '{"data":{"amount":50000,"id":1234},"error":0}';
  const signature = createHmac('sha512', key)
    .update(timestamp + '.' + canonical)
    .digest('hex');
  const header = 't=' + timestamp + ',v1=' + signature;
  assert.equal(verifyCassoSignature(header, payload, key), true);
  assert.equal(verifyCassoSignature(header, { ...payload, data: { ...payload.data, amount: 1 } }, key), false);
  assert.equal(verifyCassoSignature('t=123,v1=' + signature, payload, key), false);
  assert.equal(verifyCassoSignature(header, payload, 'another-test-fixture'), false);
});

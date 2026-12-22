import { Buffer } from 'node:buffer';
import { createHmac, timingSafeEqual } from 'node:crypto';

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, sortKeys(value[key])]),
  );
}

export function verifyCassoSignature(header, payload, key) {
  const match = /^t=(\d{13}),\s*v1=([a-f0-9]{128})$/i.exec(header ?? '');
  if (!match || !key) return false;
  const [, timestamp, signature] = match;
  const expected = createHmac('sha512', key)
    .update(timestamp + '.' + JSON.stringify(sortKeys(payload)))
    .digest();
  return timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}

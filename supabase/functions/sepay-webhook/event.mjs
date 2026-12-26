import { Buffer } from 'node:buffer';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

/** A key without the spaces and invisible characters that copying can add. */
export const cleanKey = (value) => (value ?? '').replace(/[^\x21-\x7e]/g, '');

/** Shows whether two places hold the same key without showing the key. */
export const keyMark = (key) => createHash('sha256').update(key).digest('hex').slice(0, 8);

/**
 * Whether SePay signed this body with our key: HMAC-SHA256 of `timestamp.body`, over the body exactly as received.
 * The age is not checked, because a repeated event cannot count twice.
 */
export function sepaySigned(signature, timestamp, body, key) {
  const match = /^sha256=([a-f0-9]{64})$/i.exec(signature ?? '');
  if (!match || !timestamp || !key) return false;
  return timingSafeEqual(
    createHmac('sha256', key).update(`${timestamp}.${body}`).digest(),
    Buffer.from(match[1], 'hex'),
  );
}

const plain = (value) =>
  String(value ?? '')
    .replace(/\s/g, '')
    .toUpperCase();
const end = (value) => (value ? '…' + value.slice(-4) : 'empty');

/** Why this signed event cannot be a donation, or '' when it can. The text goes to the function log. */
export function skipReason(event, account) {
  if (event?.transferType !== 'in') return 'not an incoming transfer';
  // A transfer into a virtual account names it in subAccount, and the main account in accountNumber.
  const receivers = [plain(event.accountNumber), plain(event.subAccount)];
  if (!account || !receivers.includes(plain(account)))
    return `account: got ${receivers.map(end).join(', ')}, expected ${end(plain(account))}`;
  if (!Number.isSafeInteger(event.id) || event.id < 1) return 'transaction id is not a positive whole number';
  const amount = event.transferAmount;
  if (!Number.isInteger(amount) || amount < 1000 || amount > 1000000000) return 'amount outside 1.000 to 1.000.000.000';
  if (typeof event.content !== 'string') return 'no transfer note';
  return '';
}

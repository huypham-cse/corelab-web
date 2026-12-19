export const defaultDonation = {
  amount: 500000,
  name: '',
  email: '',
  phone: '',
  message: '',
  company: false,
  anonymous: false,
  updates: false,
};
export function validAmount(value) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 1000 || n > 1_000_000_000)
    throw new Error('Số tiền cần từ 1.000 đến 1.000.000.000 đồng.');
  return n;
}
export function sanitizeDonation(input) {
  let amount = defaultDonation.amount;
  try {
    amount = validAmount(input?.amount);
  } catch {
    /* Recover an invalid local draft. */
  }
  const result = { ...defaultDonation, amount };
  for (const key of ['name', 'email', 'phone', 'message'])
    result[key] = typeof input?.[key] === 'string' ? input[key].slice(0, key === 'message' ? 1000 : 254) : '';
  for (const key of ['company', 'anonymous', 'updates']) result[key] = input?.[key] === true;
  return result;
}

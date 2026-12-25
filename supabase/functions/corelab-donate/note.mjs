// The transfer note of a donation: NAME-hhmmssddmmyyyy-MESSAGE. The checkout imports this file too.
const NOTE_MAX = 50; // VietQR accepts 50 characters without accents
const NAME_MAX = 22;

const plain = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/gi, 'd')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim();

export function transferNote({ name, message = '', time }) {
  const donor = plain(name).replaceAll(' ', '').slice(0, NAME_MAX);
  const [date, clock] = new Date(+time + 7 * 3600_000).toISOString().split('T'); // Vietnam time
  const stamp = clock.slice(0, 8).replaceAll(':', '') + date.split('-').reverse().join('');
  const start = `${donor.length < 2 ? 'BANGOP' : donor}-${stamp}`;
  const words = plain(message)
    .slice(0, NOTE_MAX - start.length - 1)
    .trim();
  return words ? `${start}-${words}` : start;
}

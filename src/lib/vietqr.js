// The text inside a VietQR code (EMVCo, NAPAS transfer to an account). Drawn in the browser, so no image service sees it.
const tlv = (id, value) => id + String(value.length).padStart(2, '0') + value;

/** CRC-16/CCITT-FALSE over ASCII text. */
export function crc16(text) {
  let crc = 0xffff;
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function vietQr({ bin, account, amount, note }) {
  const receiver = tlv('00', bin) + tlv('01', account);
  const body =
    tlv('00', '01') +
    tlv('01', '12') +
    tlv('38', tlv('00', 'A000000727') + tlv('01', receiver) + tlv('02', 'QRIBFTTA')) +
    tlv('53', '704') +
    tlv('54', String(amount)) +
    tlv('58', 'VN') +
    tlv('62', tlv('08', note)) +
    '6304';
  return body + crc16(body);
}

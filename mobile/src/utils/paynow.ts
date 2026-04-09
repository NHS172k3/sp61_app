/**
 * Generates a PayNow SGQR string (EMVCo QR Code spec).
 * The resulting string can be rendered as a QR code and scanned
 * by Singapore banking apps (DBS, POSB, OCBC, etc.).
 *
 * For demo purposes, use a dedicated demo mobile number.
 */

// DEMO PayNow number — replace with the task requester's PayNow-registered mobile
// For the demo, we use a single static number and show the task amount as a label.
export const DEMO_PAYNOW_MOBILE = '+6597898034'; // TODO: replace with actual demo number

function crc16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(tag: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${tag}${len}${value}`;
}

/**
 * Generates a PayNow SGQR string for a given amount and mobile number.
 * @param amount - Payment amount in SGD (e.g. 15 for $15.00)
 * @param mobileNumber - PayNow-registered mobile in E.164 format (e.g. '+6591234567')
 */
export function generatePayNowQR(amount: number, mobileNumber: string = DEMO_PAYNOW_MOBILE): string {
  const proxy = mobileNumber; // mobile proxy
  const proxyType = '2'; // 0 = UEN, 1 = NRIC/FIN, 2 = Mobile

  // Build PayNow merchant account info (tag 26)
  const payNowInfo =
    tlv('00', 'SG.PAYNOW') +
    tlv('01', proxyType) +
    tlv('02', proxy) +
    tlv('03', 'N'); // editable amount flag (N = not editable by payer)

  const amountStr = amount.toFixed(2);

  // Assemble the QR payload (without CRC)
  let payload =
    tlv('00', '01') + // payload format indicator
    tlv('01', '12') + // point of initiation: dynamic
    tlv('26', payNowInfo) + // PayNow merchant account info
    tlv('52', '0000') + // merchant category code
    tlv('53', '702') + // currency: SGD
    tlv('54', amountStr) + // transaction amount
    tlv('58', 'SG') + // country
    tlv('59', 'NeighbourTask') + // merchant name
    tlv('60', 'Singapore') + // merchant city
    '6304'; // CRC tag + length placeholder

  const checksum = crc16(payload);
  return payload + checksum;
}

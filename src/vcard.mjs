/**
 * vCard 3.0 generator (RFC 2426). 3.0 is used on purpose: it is the version
 * with the most reliable import on both iOS and Android.
 */

const encoder = new TextEncoder();

/** Escapes a TEXT value (RFC 2426 §4). */
export function escapeText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/** Folds a content line at 75 octets without splitting multi-byte characters. */
export function foldLine(line) {
  if (encoder.encode(line).length <= 75) return line;
  const parts = [];
  let current = '';
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    if (bytes + size > limit) {
      parts.push(current);
      current = '';
      bytes = 0;
      limit = 74; // continuation lines start with a space
    }
    current += ch;
    bytes += size;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

/**
 * @param {ReturnType<import('./view-model.mjs').createViewModel>} vm
 * @param {{ photo?: { type: 'JPEG' | 'PNG', base64: string } }} [options]
 */
export function createVCard(vm, { photo } = {}) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeText(vm.lastName ?? '')};${escapeText(vm.firstName)};;;`,
    `FN:${escapeText(vm.name)}`,
  ];

  if (vm.company) lines.push(`ORG:${escapeText(vm.company)}`);
  if (vm.title) lines.push(`TITLE:${escapeText(vm.title)}`);
  if (vm.email) lines.push(`EMAIL;TYPE=INTERNET,PREF:${vm.email}`);
  if (vm.phone) lines.push(`TEL;TYPE=CELL:${vm.phone}`);
  if (vm.website) lines.push(`URL:${vm.website}`);

  // Grouped items carry a label that Apple Contacts displays (X-ABLabel);
  // other clients ignore the label and keep the URL.
  vm.socialLinks.forEach((link, i) => {
    lines.push(`item${i + 1}.URL:${link.url}`, `item${i + 1}.X-ABLabel:${escapeText(link.label)}`);
  });

  if (vm.bio) lines.push(`NOTE:${escapeText(vm.bio)}`);
  if (photo) lines.push(`PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`);

  lines.push('END:VCARD');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

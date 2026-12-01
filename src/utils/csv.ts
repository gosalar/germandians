/**
 * Escapes a single CSV cell according to RFC 4180 (commas, double quotes, CR and LF) and
 * neutralises leading spreadsheet formula characters (including control-char and fullwidth forms).
 */
export function escapeCsvField(value: string): string {
  const asText = /^[\t\r\n]|^[\s\p{Cc}]*[=+\-@＝＋－＠]/u.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(asText)) {
    return `"${asText.replaceAll('"', '""')}"`;
  }
  return asText;
}

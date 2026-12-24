export function normalizeWhitespace(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim();
}

export function parseMoneyToCents(text) {
  const raw = normalizeWhitespace(text);
  const negative = /-\s*[$€£¥]|[$€£¥]\s*-/.test(raw);
  const numeric = raw.replace(/[^0-9.,]/g, '').replace(/,/g, '');
  const value = Number.parseFloat(numeric);
  if (!Number.isFinite(value)) {
    throw new Error(`Unable to parse a money value from "${text}"`);
  }
  const cents = Math.round(value * 100);
  return negative ? -Math.abs(cents) : cents;
}

export function formatCents(cents, symbol = '$') {
  const sign = cents < 0 ? '-' : '';
  const absolute = Math.abs(cents);
  const whole = Math.floor(absolute / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${symbol}${whole}.${String(absolute % 100).padStart(2, '0')}`;
}

/*
 * VAT calculator maths (free tool at /tools/vat-calculator). Pure functions, no imports, so the tests can load this
 * file directly (tests/site/vat.test.mjs).
 *
 * Amounts are whole pence. The VAT is rounded to the nearest penny (half a penny rounds up) using whole numbers only,
 * and the other figure is worked out from it, so net + VAT always equals the total.
 * Rates from GOV.UK "VAT rates". A qualified accountant checks this file before the page goes live.
 */

const SOURCE = 'https://www.gov.uk/vat-rates';

export const VAT_RATES = [
  { key: 'standard', pct: 20, label: 'Standard rate', short: 'Standard', source: SOURCE },
  { key: 'reduced', pct: 5, label: 'Reduced rate', short: 'Reduced', source: SOURCE },
  { key: 'zero', pct: 0, label: 'Zero rate', short: 'Zero', source: SOURCE },
] as const;

export type VatMode = 'add' | 'remove';
export type VatResult = { net: number; vat: number; gross: number };

/** Largest amount accepted: £100 million. */
const MAX = 10_000_000_000;

/** `a / b` rounded to the nearest whole number, half rounding up (a and b are positive whole numbers). */
function divRound(a: number, b: number): number {
  return Math.floor((2 * a + b) / (2 * b));
}

/** "add": amount is the price without VAT. "remove": amount is the price including VAT. */
export function calcVat({ mode, pct, amount }: { mode: VatMode; pct: number; amount: number }): VatResult {
  const p = Math.max(0, Math.round(amount));
  if (mode === 'add') {
    const vat = divRound(p * pct, 100);
    return { net: p, vat, gross: p + vat };
  }
  const vat = divRound(p * pct, 100 + pct);
  return { net: p - vat, vat, gross: p };
}

/** What someone typed, in pence. "£1,234.56" → 123456. Anything that isn't an amount is 0. */
export function parseAmount(text: string): number {
  const clean = String(text ?? '').replace(/[£,\s]/g, '');
  if (!/^\d*\.?\d*$/.test(clean) || clean === '' || clean === '.') return 0;
  const pence = Math.round(Number(clean) * 100);
  return Number.isFinite(pence) ? Math.min(MAX, Math.max(0, pence)) : 0;
}

/** True when the text is something other than an amount (empty is fine). */
export function badAmount(text: string): boolean {
  const clean = String(text ?? '').replace(/[£,\s]/g, '');
  return clean !== '' && (!/^\d*\.?\d*$/.test(clean) || clean === '.');
}

/** "£1,234.56". Built by hand, without toLocaleString, so it is the same everywhere. */
export function formatPounds(pence: number): string {
  const p = Math.max(0, Math.round(pence));
  const whole = String(Math.floor(p / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `£${whole}.${String(p % 100).padStart(2, '0')}`;
}

/** The share of a VAT-inclusive price that is VAT: 20% → "1/6", 5% → "1/21". Null at 0%. */
export function vatFraction(pct: number): string | null {
  if (pct <= 0) return null;
  const d = (100 + pct) / pct;
  return Number.isInteger(d) ? `1/${d}` : null;
}

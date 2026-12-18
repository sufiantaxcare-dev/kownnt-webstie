// VAT calculator maths (docs/MARKETING_PAGES_PLAN.md, free tools). Written before the code, 18 Dec 2026.
// Run: node --test tests/site/vat.test.mjs
//
// UK VAT rates from GOV.UK "VAT rates" (standard 20%, reduced 5%, zero 0%). Amounts are in pence.
// Each answer is rounded to the nearest penny (half a penny rounds up), and net + VAT always equals the total.
// The accountant who signs off the page also checks this list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcVat, parseAmount, formatPounds, vatFraction, VAT_RATES } from '../../src/lib/vat.ts';

test('the three UK VAT rates, standard first, each with a GOV.UK source', () => {
  assert.deepEqual(VAT_RATES.map((r) => r.pct), [20, 5, 0]);
  assert.deepEqual(VAT_RATES.map((r) => r.key), ['standard', 'reduced', 'zero']);
  for (const r of VAT_RATES) assert.match(r.source, /^https:\/\/www\.gov\.uk\//);
});

test('adding VAT at 20%: £100 becomes £120', () => {
  assert.deepEqual(calcVat({ mode: 'add', pct: 20, amount: 10000 }), { net: 10000, vat: 2000, gross: 12000 });
});

test('taking VAT off at 20%: £120 is £100 plus £20 VAT', () => {
  assert.deepEqual(calcVat({ mode: 'remove', pct: 20, amount: 12000 }), { net: 10000, vat: 2000, gross: 12000 });
});

test('taking VAT off £10 at 20%: VAT is a sixth, £1.67, so the price without VAT is £8.33', () => {
  assert.deepEqual(calcVat({ mode: 'remove', pct: 20, amount: 1000 }), { net: 833, vat: 167, gross: 1000 });
});

test('rounding to the nearest penny: £19.99 plus 20% is £23.99 (VAT £3.998 rounds to £4.00)', () => {
  assert.deepEqual(calcVat({ mode: 'add', pct: 20, amount: 1999 }), { net: 1999, vat: 400, gross: 2399 });
});

test('half a penny rounds up: 10p plus 5% VAT is 11p', () => {
  assert.deepEqual(calcVat({ mode: 'add', pct: 5, amount: 10 }), { net: 10, vat: 1, gross: 11 });
});

test('the reduced rate, 5%, both ways', () => {
  assert.deepEqual(calcVat({ mode: 'add', pct: 5, amount: 1234 }), { net: 1234, vat: 62, gross: 1296 });
  assert.deepEqual(calcVat({ mode: 'remove', pct: 5, amount: 10500 }), { net: 10000, vat: 500, gross: 10500 });
  assert.deepEqual(calcVat({ mode: 'remove', pct: 5, amount: 10000 }), { net: 9524, vat: 476, gross: 10000 });
});

test('zero rate: no VAT, the price stays the same', () => {
  assert.deepEqual(calcVat({ mode: 'add', pct: 0, amount: 5000 }), { net: 5000, vat: 0, gross: 5000 });
  assert.deepEqual(calcVat({ mode: 'remove', pct: 0, amount: 5000 }), { net: 5000, vat: 0, gross: 5000 });
});

test('net plus VAT always equals the total, for every penny up to £50', () => {
  for (const pct of [20, 5]) for (const mode of ['add', 'remove']) for (let p = 0; p <= 5000; p++) {
    const r = calcVat({ mode, pct, amount: p });
    assert.equal(r.net + r.vat, r.gross, `${mode} ${pct}% of ${p}p`);
    assert.equal(mode === 'add' ? r.net : r.gross, p);
  }
});

test('big amounts stay exact: £1,000,000 plus 20%', () => {
  assert.deepEqual(calcVat({ mode: 'add', pct: 20, amount: 100000000 }), { net: 100000000, vat: 20000000, gross: 120000000 });
});

test('reading what people type: pound signs, commas and pence; anything else is nothing', () => {
  assert.equal(parseAmount('£1,234.56'), 123456);
  assert.equal(parseAmount(' 100 '), 10000);
  assert.equal(parseAmount('49.9'), 4990);
  assert.equal(parseAmount(''), 0);
  assert.equal(parseAmount('abc'), 0);
  assert.equal(parseAmount('-5'), 0);
  assert.equal(parseAmount('1.2.3'), 0);
});

test('showing money: always pounds and pence', () => {
  assert.equal(formatPounds(123456), '£1,234.56');
  assert.equal(formatPounds(1000), '£10.00');
  assert.equal(formatPounds(5), '£0.05');
});

test('the VAT fraction of a price that includes VAT', () => {
  assert.equal(vatFraction(20), '1/6');
  assert.equal(vatFraction(5), '1/21');
  assert.equal(vatFraction(0), null);
});

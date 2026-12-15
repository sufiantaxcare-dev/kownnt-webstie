// Price maths for the pricing page tools (14 Dec 2026). Run: node --test tests/site/price-calc.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { businessPrice, firmPrice, trialSteps, money } from '../../src/lib/price-calc.ts';

const P = { perBusinessPence: 1900, vatPercent: 20, partnerDiscountPercent: 25, trialDays: 30 };

test('money: pounds with pence only when needed', () => {
  assert.equal(money(1900), '£19');
  assert.equal(money(2280), '£22.80');
  assert.equal(money(142500), '£1,425');
  assert.equal(money(1425), '£14.25');
});

test('one business: £19 + £3.80 VAT = £22.80', () => {
  assert.deepEqual(businessPrice(1, P), { count: 1, net: 1900, vat: 380, gross: 2280 });
});

test('several businesses add up, clamped to 1..20 whole businesses', () => {
  assert.deepEqual(businessPrice(3, P), { count: 3, net: 5700, vat: 1140, gross: 6840 });
  assert.equal(businessPrice(0, P).count, 1);
  assert.equal(businessPrice(99, P).count, 20);
  assert.equal(businessPrice(2.7, P).count, 2);
});

test('accountants: partner price is 25% off, saving shown against the normal price', () => {
  assert.deepEqual(firmPrice(10, P), { clients: 10, each: 1425, net: 14250, saving: 4750 });
  assert.equal(firmPrice(0, P).clients, 1);
  assert.equal(firmPrice(500, P).clients, 200);
});

test('trial steps come from the trial length and the stated reminders', () => {
  assert.deepEqual(trialSteps(30).map((s) => s.day), [1, 23, 29, 30]);
  assert.deepEqual(trialSteps(14).map((s) => s.day), [1, 7, 13, 14]);
});

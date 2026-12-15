// True facts for the proof strips (15 Dec 2026, docs/PAGES_REDESIGN_PLAN_V2.md). Run: node --test tests/site/proof.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFacts, proofFor as pick } from '../../src/content/proof.ts';

// The same inputs site.ts gives the real wrapper (src/content/proof-facts.ts).
const FACTS = buildFacts({ perBusiness: '£19', perClient: '£14.25', trialDays: 30, partnerDiscountPercent: 25, companyNumber: '11409294', legalName: 'Tax Care Certified Accountants Limited' });
const proofFor = (keys, live) => pick(FACTS, keys, live);

test('every fact has an icon from the sprite, a label and a short line', () => {
  const icons = ['i-shield', 'i-lock', 'i-bank', 'i-check', 'i-phone', 'i-briefcase', 'i-file', 'i-history', 'i-spark', 'i-receipt', 'i-key'];
  for (const [k, f] of Object.entries(FACTS)) {
    assert.ok(icons.includes(f.icon), `${k} icon`);
    assert.ok(f.label.length > 3 && f.value.length > 3, `${k} text`);
  }
});

test('prices and company details come from site.ts, not typed by hand', () => {
  assert.equal(FACTS.price.label, '£19 + VAT a month');
  assert.equal(FACTS.partner.value, '£14.25 + VAT per client');
  assert.match(FACTS.company.label, /11409294/);
});

test('the phone apps only claim the stores once they are live', () => {
  assert.match(proofFor(['platforms'], false)[0].value, /coming soon/i);
  assert.doesNotMatch(proofFor(['platforms'], true)[0].value, /coming soon/i);
});

test('proofFor keeps the order asked for', () => {
  assert.deepEqual(proofFor(['mtd', 'firm', 'security'], false).map((f) => f.key), ['mtd', 'firm', 'security']);
});

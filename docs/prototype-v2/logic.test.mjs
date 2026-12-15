// Run with: node --test docs/prototype-v2/logic.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('./logic.js');

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

test('storeFor: picks the store from the phone type', () => {
  assert.equal(L.storeFor(IPHONE), 'ios');
  assert.equal(L.storeFor(ANDROID), 'android');
  assert.equal(L.storeFor(WIN), 'desktop');
  assert.equal(L.storeFor(MAC), 'desktop');
  assert.equal(L.storeFor(MAC, 5), 'ios'); // iPad reports a Mac but has touch
  assert.equal(L.storeFor(''), 'desktop');
  assert.equal(L.storeFor(undefined), 'desktop');
});

test('stepAt: maps scroll progress to a step, clamped', () => {
  assert.equal(L.stepAt(0, 4), 0);
  assert.equal(L.stepAt(0.24, 4), 0);
  assert.equal(L.stepAt(0.25, 4), 1);
  assert.equal(L.stepAt(0.99, 4), 3);
  assert.equal(L.stepAt(1, 4), 3);
  assert.equal(L.stepAt(-2, 4), 0);
  assert.equal(L.stepAt(7, 4), 3);
  assert.equal(L.stepAt(NaN, 4), 0);
});

test('pinProgress: 0 when the section top reaches the top, 1 at the end of its run', () => {
  // section 3000 px tall, viewport 900: the pinned run is 2100 px
  assert.equal(L.pinProgress(0, 3000, 900), 0);
  assert.equal(L.pinProgress(500, 3000, 900), 0); // not reached yet
  assert.equal(L.pinProgress(-1050, 3000, 900), 0.5);
  assert.equal(L.pinProgress(-2100, 3000, 900), 1);
  assert.equal(L.pinProgress(-5000, 3000, 900), 1);
  assert.equal(L.pinProgress(-10, 800, 900), 0); // shorter than the screen: no run
});

test('nextVatDue: the next deadline is 1 month and 7 days after the quarter ends', () => {
  // Quarters ending Mar/Jun/Sep/Dec, on 11 Dec 2026: the Sep quarter was due 7 Nov, next is Dec quarter due 7 Feb 2027
  const a = L.nextVatDue(new Date(2026, 11, 11), 'mar');
  assert.equal(L.isoDate(a.periodEnd), '2026-12-31');
  assert.equal(L.isoDate(a.due), '2027-02-07');
  // Quarters ending Jan/Apr/Jul/Oct: Oct quarter due 7 Dec has passed on 11 Dec, so Jan quarter due 7 Mar 2027
  const b = L.nextVatDue(new Date(2026, 11, 11), 'jan');
  assert.equal(L.isoDate(b.periodEnd), '2027-01-31');
  assert.equal(L.isoDate(b.due), '2027-03-07');
  // On the due date itself it still counts as due
  const c = L.nextVatDue(new Date(2026, 11, 7), 'jan');
  assert.equal(L.isoDate(c.due), '2026-12-07');
  // Quarters ending Feb/May/Aug/Nov in a leap year: Feb 2028 ends on the 29th
  const d = L.nextVatDue(new Date(2028, 1, 10), 'feb');
  assert.equal(L.isoDate(d.periodEnd), '2028-02-29');
  assert.equal(L.isoDate(d.due), '2028-04-07');
});

test('daysUntil: whole days, never negative', () => {
  assert.equal(L.daysUntil(new Date(2026, 11, 11), new Date(2027, 1, 7)), 58);
  assert.equal(L.daysUntil(new Date(2026, 11, 11, 23, 0), new Date(2026, 11, 12)), 1);
  assert.equal(L.daysUntil(new Date(2026, 11, 11), new Date(2026, 11, 1)), 0);
});

test('formatMoney and formatDate: UK style', () => {
  assert.equal(L.formatMoney(1840), '£1,840.00');
  assert.equal(L.formatMoney(-184.2), '−£184.20');
  assert.equal(L.formatMoney(0.1 + 0.2), '£0.30');
  assert.equal(L.formatDate(new Date(2027, 1, 7)), '7 February 2027');
});

test('askAnswer: answers the suggested questions from the demo books', () => {
  // Figures match the real Riverside Joinery demo screenshots on the site
  const vat = L.askAnswer('How much VAT do I owe?');
  assert.match(vat.text, /£4,241\.46/);
  assert.equal(vat.topic, 'vat');
  const spend = L.askAnswer('what did i spend on materials');
  assert.equal(spend.topic, 'spend');
  assert.match(spend.text, /£4,579\.73/);
  const profit = L.askAnswer('What is my profit so far?');
  assert.equal(profit.topic, 'profit');
  assert.match(profit.text, /£23,830\.83/);
  for (const a of [vat, spend, profit]) assert.ok(a.rows.length >= 2);
  const other = L.askAnswer('tell me a joke');
  assert.equal(other.topic, 'unknown');
  assert.match(other.text, /try one of the questions/i);
  assert.equal(L.askAnswer('').topic, 'unknown');
});

test('storeLink: live links only when the apps are live', () => {
  const cfg = { status: 'soon', ios: 'https://apps.apple.com/app/x', android: 'https://play.google.com/store/apps/details?id=x', page: 'https://kownt.ai/app' };
  assert.equal(L.storeLink(cfg, 'ios'), cfg.page);
  assert.equal(L.storeLink(cfg, 'android'), cfg.page);
  const live = { ...cfg, status: 'live' };
  assert.equal(L.storeLink(live, 'ios'), live.ios);
  assert.equal(L.storeLink(live, 'android'), live.android);
  assert.equal(L.storeLink(live, 'desktop'), live.page);
  assert.equal(L.storeLink({ ...live, ios: '' }, 'ios'), live.page); // missing link falls back
});

const LINES = [
  { id: 'a', who: 'Screwfix Direct', amount: -64.98, options: ['Tools and equipment', 'Materials', 'Repairs'] },
  { id: 'b', who: 'Harbour View Cafe Ltd', amount: -23, options: ['Subsistence', 'Entertaining'] },
  { id: 'c', who: 'M. Patel', amount: 1480, options: ['Sales', 'Other income'] },
];

test('hero review: starts with the books 690 of 714 and three lines to check', () => {
  const s = L.createReview(LINES, 690, 714);
  assert.deepEqual(L.reviewProgress(s), { done: 690, total: 714, pct: 96, remaining: 3 });
  assert.equal(L.reviewCategory(s, 'a'), 'Tools and equipment');
});

test('hero review: approving adds one line to the books, once', () => {
  let s = L.createReview(LINES, 690, 714);
  s = L.approveLine(s, 'a');
  assert.equal(L.reviewProgress(s).done, 691);
  assert.equal(L.reviewProgress(s).remaining, 2);
  s = L.approveLine(s, 'a'); // second tap does nothing
  assert.equal(L.reviewProgress(s).done, 691);
  s = L.approveLine(L.approveLine(s, 'b'), 'c');
  assert.deepEqual(L.reviewProgress(s), { done: 693, total: 714, pct: 97, remaining: 0 });
  assert.equal(L.approveLine(s, 'zzz'), s); // unknown id: same state back
});

test('hero review: changing the category, only before approval and only to a real option', () => {
  let s = L.createReview(LINES, 690, 714);
  s = L.pickCategory(s, 'a', 1);
  assert.equal(L.reviewCategory(s, 'a'), 'Materials');
  s = L.pickCategory(s, 'a', 9);
  assert.equal(L.reviewCategory(s, 'a'), 'Materials');
  s = L.pickCategory(s, 'a', -1);
  assert.equal(L.reviewCategory(s, 'a'), 'Materials');
  s = L.approveLine(s, 'a');
  s = L.pickCategory(s, 'a', 2);
  assert.equal(L.reviewCategory(s, 'a'), 'Materials'); // locked once approved
});

test('hero review: never changes the state it was given', () => {
  const s = L.createReview(LINES, 690, 714);
  const before = JSON.stringify(s);
  L.approveLine(s, 'a'); L.pickCategory(s, 'b', 1);
  assert.equal(JSON.stringify(s), before);
  assert.equal(LINES[0].pick, undefined);
});

test('wordAt: the headline word steps through the list and stops on the last', () => {
  const W = ['workshop', 'salon', 'café', 'business'];
  assert.equal(L.wordAt(0, W), 0);
  assert.equal(L.wordAt(2, W), 2);
  assert.equal(L.wordAt(3, W), 3);
  assert.equal(L.wordAt(40, W), 3);
  assert.equal(L.wordAt(-1, W), 0);
});

test('validEmail: simple check for the launch email box', () => {
  assert.equal(L.validEmail('owner@example.co.uk'), true);
  assert.equal(L.validEmail('  owner@example.com '), true);
  assert.equal(L.validEmail('owner@'), false);
  assert.equal(L.validEmail('no at sign'), false);
  assert.equal(L.validEmail(''), false);
});

test('vatInGross: the VAT inside a total that includes VAT, to the penny', () => {
  assert.equal(L.vatInGross(23, 20), 3.83); // Harbour View Cafe receipt
  assert.equal(L.vatInGross(120, 20), 20);
  assert.equal(L.vatInGross(10, 0), 0);
});

test('vatReturn: works out boxes 3 and 5 from the others (Jul-Sep 2026 demo return)', () => {
  const r = L.vatReturn({ b1: 263.21, b2: 0, b4: 224.02, b6: 1316, b7: 1866 });
  assert.equal(r.b3, 263.21);
  assert.equal(r.b5, 39.19);
  assert.equal(r.pay, true);
  assert.deepEqual(r.rows.map((x) => x.box), [1, 2, 3, 4, 5, 6, 7]);
  for (const x of r.rows) assert.ok(x.label && x.help, 'every box has a label and a plain-English explanation');
  const refund = L.vatReturn({ b1: 100, b2: 0, b4: 150.5, b6: 500, b7: 800 });
  assert.equal(refund.b5, 50.5);
  assert.equal(refund.pay, false);
});

test('planTotal: monthly price for n businesses, with and without VAT, to the penny', () => {
  assert.deepEqual(L.planTotal(1, 19), { net: 19, gross: 22.8 });
  assert.deepEqual(L.planTotal(3, 19), { net: 57, gross: 68.4 });
  assert.deepEqual(L.planTotal(3, 14.25), { net: 42.75, gross: 51.3 });
  assert.deepEqual(L.planTotal(0, 19), { net: 19, gross: 22.8 }, 'never fewer than one');
});

test('firmSaving: what a firm saves a month paying £14.25 instead of £19 per client', () => {
  assert.equal(L.firmSaving(10), 47.5);
  assert.equal(L.firmSaving(25), 118.75);
  assert.equal(L.firmSaving(1), 4.75);
});

test('quarterProgress: today on a bar from quarter start to the due date', () => {
  // quarter Oct-Dec 2026, due 7 Feb 2027; 11 Dec 2026 is part way through the quarter
  const q = L.quarterProgress(new Date(2026, 11, 11), new Date(2026, 11, 31), new Date(2027, 1, 7));
  assert.equal(q.start.getFullYear(), 2026); assert.equal(q.start.getMonth(), 9); assert.equal(q.start.getDate(), 1);
  assert.ok(q.endAt > 0.7 && q.endAt < 0.75, `quarter end sits about 72% along (${q.endAt})`);
  assert.ok(q.p > 0.55 && q.p < q.endAt, `today is before the quarter end (${q.p})`);
  assert.equal(L.quarterProgress(new Date(2027, 2, 1), new Date(2026, 11, 31), new Date(2027, 1, 7)).p, 1, 'never past the end');
  assert.equal(L.quarterProgress(new Date(2026, 5, 1), new Date(2026, 11, 31), new Date(2027, 1, 7)).p, 0, 'never before the start');
});

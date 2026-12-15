// Run with: node --test docs/prototype/logic.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('./logic.js');

test('estimateSavings: hours saved from weekly hours, share and weeks', () => {
  const r = L.estimateSavings({ hoursPerWeek: 5, savedShare: 0.5, weeksPerYear: 46 });
  assert.equal(r.hoursPerYear, 230);
  assert.equal(r.hoursSaved, 115);
  assert.equal(r.daysSaved, 14.4); // 115 / 8, one decimal
});
test('estimateSavings: clamps nonsense input', () => {
  const r = L.estimateSavings({ hoursPerWeek: -3, savedShare: 4, weeksPerYear: 99 });
  assert.equal(r.hoursPerYear, 0);
  assert.equal(r.hoursSaved, 0);
  const s = L.estimateSavings({ hoursPerWeek: 100, savedShare: 4, weeksPerYear: 99 });
  assert.equal(s.hoursPerYear, 40 * 52); // capped at 40 h a week, 52 weeks
  assert.equal(s.hoursSaved, s.hoursPerYear); // share capped at 1
});

const LINES = [
  { id: 'a', who: 'Screwfix', amount: -84.2, options: ['Materials', 'Tools'] },
  { id: 'b', who: 'BT Business', amount: -42, options: ['Phone', 'Utilities'] },
  { id: 'c', who: 'Adobe', amount: -19.99, options: ['Software', 'Subscriptions'] },
];
test('approve queue: starts empty, approve counts, progress is a percentage', () => {
  let q = L.createQueue(LINES, { base: 136, total: 180 });
  assert.deepEqual(L.queueProgress(q), { sorted: 136, total: 180, pct: 76, remaining: 3 });
  q = L.approve(q, 'a');
  assert.deepEqual(L.queueProgress(q), { sorted: 137, total: 180, pct: 76, remaining: 2 });
  q = L.approve(q, 'b');
  q = L.approve(q, 'c');
  assert.equal(L.queueProgress(q).remaining, 0);
  assert.equal(L.queueProgress(q).sorted, 139);
});
test('approve queue: approving twice does not double count; undo reverses', () => {
  let q = L.createQueue(LINES, { base: 10, total: 20 });
  q = L.approve(L.approve(q, 'a'), 'a');
  assert.equal(L.queueProgress(q).sorted, 11);
  q = L.undo(q, 'a');
  assert.equal(L.queueProgress(q).sorted, 10);
});
test('approve queue: change cycles the category and does not approve', () => {
  let q = L.createQueue(LINES, { base: 10, total: 20 });
  assert.equal(L.category(q, 'a'), 'Materials');
  q = L.change(q, 'a');
  assert.equal(L.category(q, 'a'), 'Tools');
  q = L.change(q, 'a');
  assert.equal(L.category(q, 'a'), 'Materials');
  assert.equal(L.queueProgress(q).sorted, 10);
});
test('approve queue: choose picks a category by index and ignores bad indexes', () => {
  let q = L.createQueue(LINES, { base: 10, total: 20 });
  q = L.choose(q, 'b', 1);
  assert.equal(L.category(q, 'b'), 'Utilities');
  q = L.choose(q, 'b', 9);
  assert.equal(L.category(q, 'b'), 'Utilities');
  q = L.choose(q, 'b', -1);
  assert.equal(L.category(q, 'b'), 'Utilities');
  assert.equal(L.queueProgress(q).sorted, 10);
});
test('approve queue is immutable', () => {
  const q = L.createQueue(LINES, { base: 10, total: 20 });
  L.approve(q, 'a');
  assert.equal(L.queueProgress(q).sorted, 10);
});

test('matchReceipt: same amount matches, different does not', () => {
  assert.equal(L.matchReceipt({ amount: 48.99 }, { amount: -48.99 }), true);
  assert.equal(L.matchReceipt({ amount: 48.99 }, { amount: -48.9 }), false);
  assert.equal(L.matchReceipt({ amount: 0.1 + 0.2 }, { amount: -0.3 }), true); // float noise
});
test('findMatch: returns the id of the matching line or null', () => {
  const lines = [{ id: 'x', amount: -10 }, { id: 'y', amount: -48.99 }];
  assert.equal(L.findMatch({ amount: 48.99 }, lines), 'y');
  assert.equal(L.findMatch({ amount: 5 }, lines), null);
});

const ENTRIES = ['Invoice INV-0031 approved', 'Bank line categorised: Software', 'VAT summary prepared', 'Receipt matched'];
test('audit chain: untouched chain verifies', () => {
  assert.equal(L.verifyChain(L.buildChain(ENTRIES)), -1);
});
test('audit chain: changing an entry breaks it at that entry', () => {
  const c = L.buildChain(ENTRIES);
  const t = L.tamper(c, 1, 'Bank line categorised: Drawings');
  assert.equal(L.verifyChain(t), 1);
  assert.equal(L.verifyChain(c), -1); // original untouched
});
test('audit chain: hashes depend on the previous entry', () => {
  const a = L.buildChain(['one', 'two']);
  const b = L.buildChain(['uno', 'two']);
  assert.notEqual(a[1].hash, b[1].hash);
});

test('easing and counters', () => {
  assert.equal(L.easeOutCubic(0), 0);
  assert.equal(L.easeOutCubic(1), 1);
  assert.ok(L.easeOutCubic(0.5) > 0.5);
  assert.equal(L.countAt(180, 0), 0);
  assert.equal(L.countAt(180, 1), 180);
  assert.equal(L.countAt(180, 2), 180); // clamped
  assert.equal(L.formatMoney(1840), '£1,840.00');
});

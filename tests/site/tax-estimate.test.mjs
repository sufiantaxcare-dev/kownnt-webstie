// Sole trader tax calculator maths (docs/NEW_PAGES_DESIGN.md, section 2). Written before the code, 17 Dec 2026.
// Run: node --test tests/site/tax-estimate.test.mjs
//
// Every expected figure here was worked out by hand from the GOV.UK / gov.scot rates for that year
// (see src/content/tax-rates.ts). The accountant who signs off the rates also checks this list: until then
// the calculator page stays a draft. Amounts are in pence.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimateTax, paymentsOnAccount, parseMoney, TAX_YEARS } from '../../src/lib/tax-estimate.ts';

const Y25 = '2025-26';
const Y26 = '2026-27';
const run = (profit, opts = {}) => estimateTax({ year: Y25, region: 'uk', turnover: profit, expenses: 0, ...opts });
const pounds = (p) => Math.round(p * 100);

// Changed 18 Dec 2026: the owner asked for the current year and the five before it (was: 2025-26 and 2026-27 only).
test('the six tax years the page offers (current and the five before), newest last, each with its GOV.UK sources', () => {
  assert.deepEqual(TAX_YEARS.map((y) => y.key), ['2021-22', '2022-23', '2023-24', '2024-25', Y25, Y26]);
  for (const y of TAX_YEARS) {
    assert.ok(y.sources.length >= 2, `${y.key} lists its sources`);
    for (const s of y.sources) assert.match(s.url, /^https:\/\/(www\.gov\.uk|www\.gov\.scot|www\.mygov\.scot)\//);
  }
});

test('parseMoney: accepts what people type, never goes negative', () => {
  assert.equal(parseMoney('38,000'), 3800000);
  assert.equal(parseMoney('£38,000.50'), 3800050);
  assert.equal(parseMoney(' 1200 '), 120000);
  assert.equal(parseMoney(''), 0);
  assert.equal(parseMoney('abc'), 0);
  assert.equal(parseMoney('-500'), 0);
  assert.equal(parseMoney('99999999999'), 1000000000, 'capped at £10 million');
});

test('profit up to the £12,570 allowance: nothing to pay', () => {
  for (const p of [0, 1000, 12570]) {
    const r = run(pounds(p));
    assert.equal(r.incomeTax, 0, `tax at £${p}`);
    assert.equal(r.class4, 0, `NI at £${p}`);
    assert.equal(r.total, 0);
  }
});

test('£38,000 turnover, £8,000 expenses (England): £3,486 tax + £1,045.80 NI', () => {
  const r = estimateTax({ year: Y25, region: 'uk', turnover: pounds(38000), expenses: pounds(8000) });
  assert.equal(r.profit, pounds(30000));
  assert.equal(r.personalAllowance, pounds(12570));
  assert.equal(r.incomeTax, pounds(3486));
  assert.equal(r.class4, pounds(1045.8));
  assert.equal(r.total, pounds(4531.8));
  assert.equal(r.keep, pounds(25468.2));
  assert.equal(r.monthly, Math.round(pounds(4531.8) / 12));
  assert.deepEqual(
    r.bands.map((b) => [b.name, b.rate, b.amount]),
    [['Basic rate', 20, pounds(3486)]],
  );
});

test('England, Wales and Northern Ireland: the rate bands', () => {
  const cases = [
    // profit, income tax, class 4
    [50270, 7540, 2262],
    [60000, 11432, 2456.6],
    [100000, 27432, 3256.6],
    [110000, 33432, 3456.6], // allowance cut to £7,570
    [125140, 42516, 3759.4], // allowance gone
    [150000, 53703, 4256.6],
  ];
  for (const [p, tax, ni] of cases) {
    const r = run(pounds(p));
    assert.equal(r.incomeTax, pounds(tax), `tax at £${p}`);
    assert.equal(r.class4, pounds(ni), `NI at £${p}`);
  }
  assert.equal(run(pounds(110000)).personalAllowance, pounds(7570));
  assert.equal(run(pounds(125140)).personalAllowance, 0);
  assert.equal(run(pounds(110000)).allowanceReduced, true);
  assert.equal(run(pounds(60000)).allowanceReduced, false);
});

test('Scotland 2025 to 2026: six bands', () => {
  const s = (p) => estimateTax({ year: Y25, region: 'scotland', turnover: pounds(p), expenses: 0 });
  assert.equal(s(30000).incomeTax, pounds(3482.82));
  assert.deepEqual(
    s(30000).bands.map((b) => [b.name, b.rate, b.amount]),
    [
      ['Starter rate', 19, pounds(537.13)],
      ['Basic rate', 20, pounds(2418.8)],
      ['Intermediate rate', 21, pounds(526.89)],
    ],
  );
  assert.equal(s(60000).incomeTax, pounds(13213.8));
  assert.equal(s(150000).incomeTax, pounds(59666.1));
  assert.equal(s(30000).class4, pounds(1045.8), 'Class 4 NI is the same across the UK');
});

test('Scotland 2026 to 2027: higher starter and basic bands', () => {
  const r = estimateTax({ year: Y26, region: 'scotland', turnover: pounds(30000), expenses: 0 });
  assert.equal(r.incomeTax, pounds(3451.07));
});

test('2026 to 2027 in England is the same as 2025 to 2026 (thresholds frozen)', () => {
  const a = run(pounds(60000));
  const b = estimateTax({ year: Y26, region: 'uk', turnover: pounds(60000), expenses: 0 });
  assert.equal(b.incomeTax, a.incomeTax);
  assert.equal(b.class4, a.class4);
});

test('trading allowance: £1,000 off turnover instead of expenses, and a hint when it is better', () => {
  const plain = estimateTax({ year: Y25, region: 'uk', turnover: pounds(20000), expenses: pounds(300) });
  assert.equal(plain.profit, pounds(19700));
  assert.equal(plain.tradingAllowanceSaves > 0, true, 'hint: £1,000 beats £300 of expenses');
  const used = estimateTax({ year: Y25, region: 'uk', turnover: pounds(20000), expenses: pounds(300), useTradingAllowance: true });
  assert.equal(used.profit, pounds(19000));
  assert.equal(used.tradingAllowanceSaves, 0);
  const worse = estimateTax({ year: Y25, region: 'uk', turnover: pounds(20000), expenses: pounds(5000) });
  assert.equal(worse.tradingAllowanceSaves, 0, 'no hint when expenses are more than £1,000');
  const tiny = estimateTax({ year: Y25, region: 'uk', turnover: pounds(800), expenses: 0, useTradingAllowance: true });
  assert.equal(tiny.profit, 0, 'never below zero');
});

test('a loss: nothing to pay, and the loss is reported', () => {
  const r = estimateTax({ year: Y25, region: 'uk', turnover: pounds(10000), expenses: pounds(14000) });
  assert.equal(r.profit, 0);
  assert.equal(r.loss, pounds(4000));
  assert.equal(r.total, 0);
});

test('other income (a job or pension) moves the profit into the right band; only the extra tax is shown', () => {
  const r = estimateTax({ year: Y25, region: 'uk', turnover: pounds(30000), expenses: 0, otherIncome: pounds(20000) });
  assert.equal(r.incomeTax, pounds(6000), '£7,486 on £50,000 less £1,486 already due on the wages');
  assert.equal(r.class4, pounds(1045.8), 'Class 4 is on profit only');
  assert.equal(r.taxOnOtherIncome, pounds(1486));
});

test('payments on account: half each, only over £1,000 and when under 80% was taxed at source', () => {
  assert.deepEqual(paymentsOnAccount(pounds(4531.8), false), { needed: true, each: pounds(2265.9) });
  assert.deepEqual(paymentsOnAccount(pounds(2500.01), false), { needed: true, each: 125000 }, 'rounded down to the penny');
  assert.deepEqual(paymentsOnAccount(pounds(1000), false), { needed: false, reason: 'small' });
  assert.deepEqual(paymentsOnAccount(pounds(5000), true), { needed: false, reason: 'at-source' });
  assert.deepEqual(paymentsOnAccount(0, false), { needed: false, reason: 'small' });
});

test('the estimate says when to pay, with the real dates for the year', () => {
  const a = run(pounds(30000));
  assert.deepEqual(a.when, { filingDue: '2027-01-31', firstPayment: '2027-01-31', secondPayment: '2027-07-31' });
  assert.deepEqual(a.paymentsOnAccount, { needed: true, each: pounds(2265.9) });
  const b = estimateTax({ year: Y26, region: 'uk', turnover: pounds(30000), expenses: 0 });
  assert.deepEqual(b.when, { filingDue: '2028-01-31', firstPayment: '2028-01-31', secondPayment: '2028-07-31' });
});

test('with wages, the 80% rule is worked out from the tax on each', () => {
  // £60,000 wages, £3,000 profit: £1,200 extra tax, but 90% of the year's tax is taken through PAYE
  const r = estimateTax({ year: Y25, region: 'uk', turnover: pounds(3000), expenses: 0, otherIncome: pounds(60000) });
  assert.equal(r.incomeTax, pounds(1200));
  assert.equal(r.class4, 0);
  assert.deepEqual(r.paymentsOnAccount, { needed: false, reason: 'at-source' });
});

test('an unknown year or region is refused, not guessed', () => {
  assert.throws(() => estimateTax({ year: '2019-20', region: 'uk', turnover: 1, expenses: 0 }));
  assert.throws(() => estimateTax({ year: Y25, region: 'mars', turnover: 1, expenses: 0 }));
});

// ---- Earlier years, added 18 Dec 2026. Worked out by hand; the accountant checks these with the rates.
const inYear = (year, profit, opts = {}) => estimateTax({ year, region: 'uk', turnover: pounds(profit), expenses: 0, ...opts });

test('every year: when the return and payments are due', () => {
  const due = Object.fromEntries(TAX_YEARS.map((y) => [y.key, [y.filingDue, y.secondPayment]]));
  assert.deepEqual(due['2021-22'], ['2023-01-31', '2023-07-31']);
  assert.deepEqual(due['2022-23'], ['2024-01-31', '2024-07-31']);
  assert.deepEqual(due['2023-24'], ['2025-01-31', '2025-07-31']);
  assert.deepEqual(due['2024-25'], ['2026-01-31', '2026-07-31']);
});

test('2021 to 2022: Class 4 at 9% from £9,568, and Class 2 at £3.05 a week', () => {
  const r = inYear('2021-22', 30000);
  assert.equal(r.incomeTax, pounds(3486));
  assert.equal(r.class4, pounds(1838.88), '9% of £20,432');
  assert.equal(r.class2, pounds(158.6), '£3.05 × 52 weeks');
  assert.equal(r.total, pounds(5483.48));
  const big = inYear('2021-22', 60000);
  assert.equal(big.incomeTax, pounds(11432));
  assert.equal(big.class4, pounds(3857.78), '9% of £40,702 + 2% of £9,730');
  // Class 2 is due from the small profits threshold, £6,515, even with no Income Tax or Class 4.
  const small = inYear('2021-22', 7000);
  assert.equal(small.incomeTax + small.class4, 0);
  assert.equal(small.class2, pounds(158.6));
  assert.equal(inYear('2021-22', 6000).class2, 0, 'under £6,515: no Class 2');
});

test('2022 to 2023: Class 4 at 9.73% from £11,908 (the levy year), Class 2 only from £11,908', () => {
  const r = inYear('2022-23', 30000);
  assert.equal(r.incomeTax, pounds(3486));
  assert.equal(r.class4, 176035, '9.73% of £18,092 = £1,760.3516, rounded down to the penny');
  assert.equal(r.class2, pounds(163.8), '£3.15 × 52 weeks');
  const top = inYear('2022-23', 60000);
  assert.equal(top.class4, Math.floor(38362 * 9.73) + Math.floor(9730 * 2.73), '9.73% to £50,270, then 2.73%');
  assert.equal(inYear('2022-23', 10000).class2, 0, 'between £6,725 and £11,908 Class 2 is treated as paid');
});

test('2021 to 2022 and 2022 to 2023: the additional rate starts at £150,000', () => {
  assert.equal(inYear('2022-23', 200000).incomeTax, pounds(74960), '£7,540 + £44,920 + £22,500');
  assert.equal(inYear('2021-22', 200000).incomeTax, pounds(74960));
  assert.equal(inYear('2023-24', 200000).incomeTax, pounds(76203), 'from 2023 to 2024 it starts at £125,140');
});

test('2023 to 2024: Class 4 at 9%, Class 2 at £3.45 a week from £12,570', () => {
  const r = inYear('2023-24', 30000);
  assert.equal(r.class4, pounds(1568.7));
  assert.equal(r.class2, pounds(179.4));
  assert.equal(r.total, pounds(5234.1));
  assert.equal(inYear('2023-24', 12000).class2, 0, 'under £12,570: treated as paid');
});

test('2024 to 2025: the same as today, 6% Class 4 and no Class 2', () => {
  const r = inYear('2024-25', 30000);
  assert.equal(r.total, pounds(4531.8));
  assert.equal(r.class2, 0);
  assert.equal(run(pounds(30000)).class2, 0, 'none in 2025 to 2026 either');
});

test('Scotland in earlier years', () => {
  const scot = (year) => estimateTax({ year, region: 'scotland', turnover: pounds(30000), expenses: 0 }).incomeTax;
  assert.equal(scot('2021-22'), pounds(3512.07), '19% of £2,097 + 20% of £10,629 + 21% of £4,704');
  assert.equal(scot('2022-23'), pounds(3507.5), '19% of £2,162 + 20% of £10,956 + 21% of £4,312');
  assert.equal(scot('2023-24'), pounds(3507.5));
  assert.equal(scot('2024-25'), pounds(3497.33), '19% of £2,306 + 20% of £11,685 + 21% of £3,439');
  const hi = (year, p) => estimateTax({ year, region: 'scotland', turnover: pounds(p), expenses: 0 }).bands.map((b) => `${b.name} ${b.rate}`);
  assert.ok(hi('2022-23', 200000).includes('Higher rate 41') && hi('2022-23', 200000).includes('Top rate 46'));
  assert.ok(hi('2023-24', 200000).includes('Higher rate 42') && hi('2023-24', 200000).includes('Top rate 47'));
  assert.ok(hi('2024-25', 100000).includes('Advanced rate 45'));
});

test('payments on account leave out Class 2 (they are half of Income Tax and Class 4 only)', () => {
  const r = inYear('2021-22', 30000);
  assert.deepEqual(r.paymentsOnAccount, { needed: true, each: 266244 }, 'half of £3,486 + £1,838.88');
});

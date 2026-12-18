/*
 * Sole trader tax calculator maths (docs/NEW_PAGES_DESIGN.md, section 2).
 * Income Tax and Class 4 National Insurance on a sole trader's profit, for England, Wales and Northern Ireland
 * or Scotland, plus payments on account. Works in pence. No imports, so the tests can load it directly.
 * Tests: tests/site/tax-estimate.test.mjs.
 *
 * Not included (the page says so): student loan, High Income Child Benefit Charge, pension payments, losses
 * from earlier years, savings and dividends, Gift Aid, Marriage Allowance, and voluntary Class 2 NI from 2024 to 2025.
 * Class 2 NI is included for 2021 to 2022 up to 2023 to 2024, when it was due on profits over a threshold.
 */

// ---------------------------------------------------------------------------------------------------------------
// RATES. One block per tax year, copied from GOV.UK and gov.scot. `checkedBy` stays null until a qualified
// accountant has checked the block; the calculator page cannot leave draft until every year is checked.
// Bands are widths of *taxable* income (income after the personal allowance), as HMRC applies them.
// ---------------------------------------------------------------------------------------------------------------

export type Band = { name: string; rate: number; /** top of the band in taxable income, pounds; null = no top */ upTo: number | null };
export type TaxYear = {
  key: string;
  label: string;
  /** 31 January after the year: return and balancing payment due, and the first payment on account for the next year. */
  filingDue: string;
  /** 31 July after that: the second payment on account for the next year. */
  secondPayment: string;
  personalAllowance: number;
  /** The allowance goes down by £1 for every £2 of income over this. */
  taperFrom: number;
  tradingAllowance: number;
  bands: { uk: Band[]; scotland: Band[] };
  class4: { lower: number; upper: number; main: number; additional: number };
  /** Class 2 NI, a flat weekly amount (pounds), due when profit is at least `from`. Null from 2024 to 2025 (voluntary). */
  class2: { weekly: number; from: number } | null;
  sources: Array<{ label: string; url: string }>;
  checkedBy: { name: string; date: string } | null;
};

const UK_BANDS: Band[] = [
  { name: 'Basic rate', rate: 20, upTo: 37700 },
  { name: 'Higher rate', rate: 40, upTo: 125140 },
  { name: 'Additional rate', rate: 45, upTo: null },
];
const CLASS4 = { lower: 12570, upper: 50270, main: 6, additional: 2 };
/** Until 2022 to 2023 the additional rate started at £150,000. */
const UK_BANDS_150K: Band[] = [
  { name: 'Basic rate', rate: 20, upTo: 37700 },
  { name: 'Higher rate', rate: 40, upTo: 150000 },
  { name: 'Additional rate', rate: 45, upTo: null },
];
const RATES_PAGE = { label: 'GOV.UK: Income Tax rates and allowances, current and past', url: 'https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past' };
const NI_PAGE = { label: 'GOV.UK: National Insurance rates and allowances', url: 'https://www.gov.uk/government/publications/rates-and-allowances-national-insurance-contributions/rates-and-allowances-national-insurance-contributions' };
const scotPage = (y: string): { label: string; url: string } => ({ label: `gov.scot: Scottish Income Tax rates and bands, ${y.replace('-to-', ' to ')}`, url: `https://www.gov.scot/publications/scottish-income-tax-rates-and-bands/pages/rates-and-bands-${y}/` });

export const TAX_YEARS: TaxYear[] = [
  {
    key: '2021-22',
    label: '2021 to 2022',
    filingDue: '2023-01-31',
    secondPayment: '2023-07-31',
    personalAllowance: 12570,
    taperFrom: 100000,
    tradingAllowance: 1000,
    bands: {
      uk: UK_BANDS_150K,
      // Starter £12,571–£14,667, basic to £25,296, intermediate to £43,662, higher to £150,000.
      scotland: [
        { name: 'Starter rate', rate: 19, upTo: 2097 },
        { name: 'Basic rate', rate: 20, upTo: 12726 },
        { name: 'Intermediate rate', rate: 21, upTo: 31092 },
        { name: 'Higher rate', rate: 41, upTo: 150000 },
        { name: 'Top rate', rate: 46, upTo: null },
      ],
    },
    class4: { lower: 9568, upper: 50270, main: 9, additional: 2 },
    class2: { weekly: 3.05, from: 6515 },
    // gov.scot has moved 2021 to 2022 to its web archive; the index links to it. To be confirmed by the accountant.
    sources: [RATES_PAGE, NI_PAGE, { label: 'gov.scot: Scottish Income Tax rates and bands (earlier years in the archive)', url: 'https://www.gov.scot/publications/scottish-income-tax-rates-and-bands/' }],
    checkedBy: null,
  },
  {
    key: '2022-23',
    label: '2022 to 2023',
    filingDue: '2024-01-31',
    secondPayment: '2024-07-31',
    personalAllowance: 12570,
    taperFrom: 100000,
    tradingAllowance: 1000,
    bands: {
      uk: UK_BANDS_150K,
      // Starter £12,571–£14,732, basic to £25,688, intermediate to £43,662, higher to £150,000.
      scotland: [
        { name: 'Starter rate', rate: 19, upTo: 2162 },
        { name: 'Basic rate', rate: 20, upTo: 13118 },
        { name: 'Intermediate rate', rate: 21, upTo: 31092 },
        { name: 'Higher rate', rate: 41, upTo: 150000 },
        { name: 'Top rate', rate: 46, upTo: null },
      ],
    },
    // The Health and Social Care Levy year: one blended rate for the whole year, and a lower limit of £11,908.
    class4: { lower: 11908, upper: 50270, main: 9.73, additional: 2.73 },
    // Due from the lower profits limit; between £6,725 and £11,908 it was treated as paid.
    class2: { weekly: 3.15, from: 11908 },
    sources: [RATES_PAGE, NI_PAGE, scotPage('2022-to-2023')],
    checkedBy: null,
  },
  {
    key: '2023-24',
    label: '2023 to 2024',
    filingDue: '2025-01-31',
    secondPayment: '2025-07-31',
    personalAllowance: 12570,
    taperFrom: 100000,
    tradingAllowance: 1000,
    bands: {
      uk: UK_BANDS,
      // Starter £12,571–£14,732, basic to £25,688, intermediate to £43,662, higher to £125,140.
      scotland: [
        { name: 'Starter rate', rate: 19, upTo: 2162 },
        { name: 'Basic rate', rate: 20, upTo: 13118 },
        { name: 'Intermediate rate', rate: 21, upTo: 31092 },
        { name: 'Higher rate', rate: 42, upTo: 125140 },
        { name: 'Top rate', rate: 47, upTo: null },
      ],
    },
    class4: { lower: 12570, upper: 50270, main: 9, additional: 2 },
    // Due from £12,570; between £6,725 and £12,570 it was treated as paid.
    class2: { weekly: 3.45, from: 12570 },
    sources: [RATES_PAGE, NI_PAGE, scotPage('2023-to-2024')],
    checkedBy: null,
  },
  {
    key: '2024-25',
    label: '2024 to 2025',
    filingDue: '2026-01-31',
    secondPayment: '2026-07-31',
    personalAllowance: 12570,
    taperFrom: 100000,
    tradingAllowance: 1000,
    bands: {
      uk: UK_BANDS,
      // Starter £12,571–£14,876, basic to £26,561, intermediate to £43,662, higher to £75,000, advanced to £125,140.
      scotland: [
        { name: 'Starter rate', rate: 19, upTo: 2306 },
        { name: 'Basic rate', rate: 20, upTo: 13991 },
        { name: 'Intermediate rate', rate: 21, upTo: 31092 },
        { name: 'Higher rate', rate: 42, upTo: 62430 },
        { name: 'Advanced rate', rate: 45, upTo: 125140 },
        { name: 'Top rate', rate: 48, upTo: null },
      ],
    },
    class4: CLASS4,
    class2: null,
    sources: [RATES_PAGE, NI_PAGE, scotPage('2024-to-2025')],
    checkedBy: null,
  },
  {
    key: '2025-26',
    label: '2025 to 2026',
    filingDue: '2027-01-31',
    secondPayment: '2027-07-31',
    personalAllowance: 12570,
    taperFrom: 100000,
    tradingAllowance: 1000,
    bands: {
      uk: UK_BANDS,
      // Starter £12,571–£15,397, basic to £27,491, intermediate to £43,662, higher to £75,000, advanced to £125,140.
      scotland: [
        { name: 'Starter rate', rate: 19, upTo: 2827 },
        { name: 'Basic rate', rate: 20, upTo: 14921 },
        { name: 'Intermediate rate', rate: 21, upTo: 31092 },
        { name: 'Higher rate', rate: 42, upTo: 62430 },
        { name: 'Advanced rate', rate: 45, upTo: 125140 },
        { name: 'Top rate', rate: 48, upTo: null },
      ],
    },
    class4: CLASS4,
    class2: null,
    sources: [
      { label: 'GOV.UK: Income Tax rates and allowances', url: 'https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past' },
      { label: 'GOV.UK: Income Tax in Scotland, 2025 to 2026', url: 'https://www.gov.uk/scottish-income-tax/2025-to-2026-tax-year' },
      { label: 'GOV.UK: Self-employed National Insurance rates', url: 'https://www.gov.uk/self-employed-national-insurance-rates' },
    ],
    checkedBy: null,
  },
  {
    key: '2026-27',
    label: '2026 to 2027',
    filingDue: '2028-01-31',
    secondPayment: '2028-07-31',
    personalAllowance: 12570,
    taperFrom: 100000,
    tradingAllowance: 1000,
    bands: {
      uk: UK_BANDS,
      // Starter £12,571–£16,537, basic to £29,526, intermediate to £43,662; higher, advanced and top unchanged.
      scotland: [
        { name: 'Starter rate', rate: 19, upTo: 3967 },
        { name: 'Basic rate', rate: 20, upTo: 16956 },
        { name: 'Intermediate rate', rate: 21, upTo: 31092 },
        { name: 'Higher rate', rate: 42, upTo: 62430 },
        { name: 'Advanced rate', rate: 45, upTo: 125140 },
        { name: 'Top rate', rate: 48, upTo: null },
      ],
    },
    class4: CLASS4,
    class2: null,
    sources: [
      { label: 'GOV.UK: Budget 2026, rates and allowances', url: 'https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances' },
      { label: 'mygov.scot: Scottish Income Tax, 6 April 2026 to 5 April 2027', url: 'https://www.mygov.scot/scottish-income-tax/current-income-tax-rates' },
      { label: 'GOV.UK: Self-employed National Insurance rates', url: 'https://www.gov.uk/self-employed-national-insurance-rates' },
    ],
    checkedBy: null,
  },
];

// ---------------------------------------------------------------------------------------------------------------

export type Region = 'uk' | 'scotland';
export type EstimateInput = {
  year: string;
  region: Region;
  /** All in pence. */
  turnover: number;
  expenses: number;
  useTradingAllowance?: boolean;
  /** Wages or a pension, taxed through PAYE. */
  otherIncome?: number;
};
export type PaymentsOnAccount = { needed: true; each: number } | { needed: false; reason: 'small' | 'at-source' };
export type Estimate = {
  year: TaxYear;
  profit: number;
  loss: number;
  personalAllowance: number;
  allowanceReduced: boolean;
  bands: Array<{ name: string; rate: number; taxed: number; amount: number }>;
  incomeTax: number;
  class4: number;
  class4Parts: Array<{ rate: number; taxed: number; amount: number }>;
  /** Class 2 NI for the year (52 weeks), 0 when not due. Not part of payments on account. */
  class2: number;
  class2Weekly: number;
  total: number;
  keep: number;
  monthly: number;
  /** What using the £1,000 trading allowance instead of the expenses entered would save; 0 when it would not. */
  tradingAllowanceSaves: number;
  taxOnOtherIncome: number;
  paymentsOnAccount: PaymentsOnAccount;
  when: { filingDue: string; firstPayment: string; secondPayment: string };
};

const MAX = 1_000_000_000; // £10 million

/** "38,000", "£38,000.50", " 1200 " → pence. Anything else, or negative, is 0. */
export function parseMoney(text: string): number {
  const clean = String(text ?? '').replace(/[£,\s]/g, '');
  if (!/^\d*\.?\d*$/.test(clean) || clean === '' || clean === '.') return 0;
  const pence = Math.round(Number(clean) * 100);
  return Number.isFinite(pence) ? Math.min(MAX, Math.max(0, pence)) : 0;
}

/** "£4,532", or "£4,531.80" when `exact`. */
export function money(pence: number, exact = false): string {
  const v = pence / 100;
  return `£${(exact ? v : Math.round(v)).toLocaleString('en-GB', exact ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })}`;
}

function findYear(key: string): TaxYear {
  const y = TAX_YEARS.find((t) => t.key === key);
  if (!y) throw new Error(`No rates for tax year ${key}`);
  return y;
}

const floorPounds = (pence: number): number => Math.floor(Math.max(0, pence) / 100);

/** The personal allowance for this income, in pounds, after the taper over £100,000. */
function allowanceFor(incomePounds: number, y: TaxYear): number {
  const cut = Math.floor(Math.max(0, incomePounds - y.taperFrom) / 2);
  return Math.max(0, y.personalAllowance - cut);
}

/** Income Tax on a total income (pounds), split by band. Amounts in pence (pounds × rate % = pence). */
function incomeTaxOn(incomePounds: number, y: TaxYear, region: Region) {
  const allowance = allowanceFor(incomePounds, y);
  const taxable = Math.max(0, incomePounds - allowance);
  const bands: Array<{ name: string; rate: number; taxed: number; amount: number }> = [];
  let floor = 0;
  for (const b of y.bands[region]) {
    const top = b.upTo ?? Infinity;
    const taxed = Math.max(0, Math.min(taxable, top) - floor);
    if (taxed > 0) bands.push({ name: b.name, rate: b.rate, taxed: taxed * 100, amount: taxed * b.rate });
    floor = top;
    if (taxable <= top) break;
  }
  return { allowance, bands, total: bands.reduce((s, b) => s + b.amount, 0) };
}

function class4On(profitPounds: number, y: TaxYear) {
  const c = y.class4;
  const main = Math.max(0, Math.min(profitPounds, c.upper) - c.lower);
  const extra = Math.max(0, profitPounds - c.upper);
  const parts = [
    // pounds × rate % = pence; a rate like 9.73% gives part pence, rounded down.
    { rate: c.main, taxed: main * 100, amount: Math.floor(main * c.main + 1e-9) },
    { rate: c.additional, taxed: extra * 100, amount: Math.floor(extra * c.additional + 1e-9) },
  ].filter((p) => p.taxed > 0);
  return { parts, total: parts.reduce((s, p) => s + p.amount, 0) };
}

/** Two equal payments, each half of the bill, rounded down to the penny; none for £1,000 or less, or when 80% or more was taxed at source. */
export function paymentsOnAccount(billPence: number, mostTaxedAtSource: boolean): PaymentsOnAccount {
  if (billPence <= 100000) return { needed: false, reason: 'small' };
  if (mostTaxedAtSource) return { needed: false, reason: 'at-source' };
  return { needed: true, each: Math.floor(billPence / 2) };
}

export function estimateTax(input: EstimateInput): Estimate {
  const y = findYear(input.year);
  if (input.region !== 'uk' && input.region !== 'scotland') throw new Error(`Unknown region ${String(input.region)}`);
  const turnover = Math.max(0, input.turnover);
  const expenses = Math.max(0, input.expenses);
  const allowancePence = y.tradingAllowance * 100;
  const deduction = input.useTradingAllowance ? allowancePence : expenses;
  const profitPence = Math.max(0, turnover - deduction);
  const loss = input.useTradingAllowance ? 0 : Math.max(0, expenses - turnover);
  const profit = floorPounds(profitPence);
  const other = floorPounds(input.otherIncome ?? 0);

  const all = incomeTaxOn(profit + other, y, input.region);
  const wagesOnly = incomeTaxOn(other, y, input.region);
  const incomeTax = all.total - wagesOnly.total;
  // The bands shown are the ones the profit falls into: the whole-income split minus what the wages used.
  const bands = other === 0 ? all.bands : subtractBands(all.bands, wagesOnly.bands);
  const c4 = class4On(profit, y);
  const class2 = y.class2 && profit >= y.class2.from ? Math.round(y.class2.weekly * 100) * 52 : 0;
  const total = incomeTax + c4.total + class2;
  /** What payments on account are based on: Income Tax and Class 4, never Class 2. */
  const poaBase = incomeTax + c4.total;

  let tradingAllowanceSaves = 0;
  if (!input.useTradingAllowance && turnover > 0 && expenses < allowancePence) {
    const alt = estimateTax({ ...input, useTradingAllowance: true });
    tradingAllowanceSaves = Math.max(0, total - alt.total);
  }

  const atSource = wagesOnly.total;
  const mostTaxedAtSource = atSource + poaBase > 0 && atSource / (atSource + poaBase) >= 0.8;
  return {
    year: y,
    profit: profit * 100,
    loss,
    personalAllowance: all.allowance * 100,
    allowanceReduced: all.allowance < y.personalAllowance,
    bands,
    incomeTax,
    class4: c4.total,
    class4Parts: c4.parts,
    class2,
    class2Weekly: class2 > 0 && y.class2 ? Math.round(y.class2.weekly * 100) : 0,
    total,
    keep: profit * 100 - total,
    monthly: Math.round(total / 12),
    tradingAllowanceSaves,
    taxOnOtherIncome: atSource,
    paymentsOnAccount: paymentsOnAccount(poaBase, mostTaxedAtSource),
    when: { filingDue: y.filingDue, firstPayment: y.filingDue, secondPayment: y.secondPayment },
  };
}

function subtractBands(all: Estimate['bands'], used: Estimate['bands']): Estimate['bands'] {
  return all
    .map((b) => {
      const u = used.find((x) => x.name === b.name);
      return u ? { ...b, taxed: b.taxed - u.taxed, amount: b.amount - u.amount } : b;
    })
    .filter((b) => b.taxed > 0);
}

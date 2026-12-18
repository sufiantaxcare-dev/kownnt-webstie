'use client';

/*
 * Sole trader tax calculator (docs/NEW_PAGES_DESIGN.md, section 2). Same card and numbered steps as the MTD checker
 * (ct-* classes); the answer updates as you type, no button. The maths and the rates are in lib/tax-estimate.ts.
 * On a phone a slim bar pinned to the bottom shows the answer until the answer card itself is on screen.
 * Styles: app/(v2)/new-pages.css (tx-*). Tests: tests/site/tax-calculator.test.mjs.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { estimateTax, money, parseMoney, TAX_YEARS, type Region } from '@/lib/tax-estimate';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "2027-01-31" → "31 January 2027", without time zones. */
const longDate = (iso: string): string => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
};
const nextYearLabel = (label: string): string => label.replace(/(\d{4}) to (\d{4})/, (_, a: string, b: string) => `${Number(a) + 1} to ${Number(b) + 1}`);
/** Calendar tile parts: "Jan", "31". */
const tile = (iso: string): { month: string; day: string } => {
  const [, m, d] = iso.split('-').map(Number);
  return { month: MONTHS[(m ?? 1) - 1]!.slice(0, 3), day: String(d) };
};
/** Slider ends, in pounds. Typed amounts above these still work; the slider just sits at its end. */
/** The year most people are filing now (return due 31 January 2027). */
const DEFAULT_YEAR = '2025-26';
/** The two years shown as buttons: this year and the one being filed now. The rest go in the dropdown, newest first. */
const MAIN_KEYS = ['2026-27', '2025-26'];
const MAIN_YEARS = MAIN_KEYS.map((k) => TAX_YEARS.find((t) => t.key === k)!);
const EARLIER_YEARS = [...TAX_YEARS].reverse().filter((t) => !MAIN_KEYS.includes(t.key));
const shortDate = (iso: string): string => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]!.slice(0, 3)} ${y}`;
};
const TURNOVER_MAX = 150_000;
const EXPENSES_MAX = 100_000;
const pounds = (pence: number): number => Math.round(pence / 100);
const commas = (n: number): string => n.toLocaleString('en-GB');
/** On leaving a box: "48000" → "48,000" (pence kept). Leaves anything it can't read alone, so the error shows. */
const tidy = (text: string): string => {
  const v = parseMoney(text);
  return v > 0 ? (v / 100).toLocaleString('en-GB', { maximumFractionDigits: 2 }) : text;
};
const pct1 = (part: number, whole: number): string => (whole > 0 ? `${((part / whole) * 100).toFixed(1)}%` : '0%');

/** A ring split into what you keep, Income Tax and National Insurance. */
function ShareRing({ keep, tax, ni, label }: { keep: number; tax: number; ni: number; label: string }): React.JSX.Element {
  const whole = keep + tax + ni;
  const parts = [
    { cls: 'tx-keep', v: whole > 0 ? (keep / whole) * 100 : 0 },
    { cls: 'tx-tax', v: whole > 0 ? (tax / whole) * 100 : 0 },
    { cls: 'tx-ni', v: whole > 0 ? (ni / whole) * 100 : 0 },
  ];
  let start = 0;
  return (
    <div className="tx-ring" role="img" aria-label={label}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="tx-ring-bg" cx="50" cy="50" r="40" pathLength={100} />
        {parts.map((p) => {
          const el = <circle key={p.cls} className={`tx-ring-arc ${p.cls}`} cx="50" cy="50" r="40" pathLength={100} strokeDasharray={`${p.v} ${100 - p.v}`} strokeDashoffset={-start} />;
          start += p.v;
          return el;
        })}
      </svg>
      <span className="tx-ring-mid" aria-hidden="true">
        <b className="num">{whole > 0 ? Math.round((keep / whole) * 100) : 100}%</b>
        <span>yours</span>
      </span>
    </div>
  );
}

export function TaxCalculator({ guideHref }: { guideHref: string | null }): React.JSX.Element {
  const id = useId();
  const [year, setYear] = useState(DEFAULT_YEAR);
  const [region, setRegion] = useState<Region>('uk');
  const [turnover, setTurnover] = useState('');
  const [expenses, setExpenses] = useState('');
  const [other, setOther] = useState('');
  const [useAllowance, setUseAllowance] = useState(false);
  /** The example button being pointed at or focused, shown in the preview. */
  const [pick, setPick] = useState<number | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const [answerOnScreen, setAnswerOnScreen] = useState(false);

  const started = parseMoney(turnover) > 0 || parseMoney(expenses) > 0;
  const r = started
    ? estimateTax({ year, region, turnover: parseMoney(turnover), expenses: parseMoney(expenses), useTradingAllowance: useAllowance, otherIncome: parseMoney(other) })
    : null;
  const bad = (v: string): true | undefined => (v.trim() !== '' && parseMoney(v) === 0 && !/^[£\s0.,]*$/.test(v) ? true : undefined);

  useEffect(() => {
    const el = answerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setAnswerOnScreen(Boolean(e?.isIntersecting)), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const y = r?.year ?? TAX_YEARS.find((t) => t.key === year)!;
  /** The last payment date for this year is before today. Only used once an answer shows (after typing, on the client). */
  const past = r ? new Date(`${r.paymentsOnAccount.needed ? r.when.secondPayment : r.when.firstPayment}T23:59:59`) < new Date() : false;
  const earlier = !MAIN_KEYS.includes(year);
  const earlierYear = earlier ? TAX_YEARS.find((t) => t.key === year) : undefined;
  const status = !r
    ? 'Enter your turnover to see your estimate.'
    : r.total === 0
      ? 'Nothing to pay on these figures.'
      : `Set aside about ${money(r.total)}, about ${money(r.monthly)} a month.`;

  return (
    <form className="ct-tool tx-tool" onSubmit={(e) => e.preventDefault()} aria-labelledby={`${id}-t`} noValidate>
      <h2 id={`${id}-t`} className="ct-tool-title">
        Work out your tax
      </h2>

      <fieldset className="ct-field ct-step">
        <legend>
          <span className="ct-step-n num" aria-hidden="true">
            1
          </span>
          <span>
            Tax year and where you live
            <span className="ct-hint">Filing by 31 January 2027? Choose 2025 to 2026.</span>
          </span>
        </legend>
        <div className="tx-pair">
          <div className="ct-seg tx-years" role="group" aria-label="Tax year">
            {MAIN_YEARS.map((t) => (
              <label key={t.key}>
                <input type="radio" name="year" value={t.key} checked={year === t.key} onChange={() => setYear(t.key)} />
                <span>
                  {t.label}
                  <small>Due {shortDate(t.filingDue)}</small>
                </span>
              </label>
            ))}
            <label className="tx-year-more" htmlFor={`${id}-earlier`} data-on={earlier ? 'true' : undefined}>
              <span className="tx-sr">Earlier tax year</span>
              <select id={`${id}-earlier`} name="earlierYear" value={earlier ? year : ''} onChange={(e) => e.target.value && setYear(e.target.value)}>
                <option value="">Earlier year</option>
                {EARLIER_YEARS.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
              </select>
              <span aria-hidden="true">
                {earlier ? earlierYear!.label : 'Earlier year'}
                <small>{earlier ? `Due ${shortDate(earlierYear!.filingDue)}` : '2021 to 2025'}</small>
              </span>
              <svg className="tx-year-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 10l5 5 5-5" />
              </svg>
            </label>
          </div>
          <div className="ct-seg tx-seg2" role="radiogroup" aria-label="Where you live">
            {(
              [
                ['uk', 'England, Wales or NI'],
                ['scotland', 'Scotland'],
              ] as const
            ).map(([v, l]) => (
              <label key={v}>
                <input type="radio" name="region" value={v} checked={region === v} onChange={() => setRegion(v)} />
                <span>{l}</span>
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <fieldset className="ct-field ct-step">
        <legend>
          <span className="ct-step-n num" aria-hidden="true">
            2
          </span>
          <span>
            Your business, for the whole tax year
            <span className="ct-hint">Turnover is all the money in, before costs.</span>
          </span>
        </legend>
        <label className="ct-money" htmlFor={`${id}-turnover`}>
          <span>Turnover</span>
          <span className="ct-money-input">
            <span aria-hidden>£</span>
            <input id={`${id}-turnover`} name="turnover" type="text" inputMode="decimal" autoComplete="off" placeholder="0" value={turnover} aria-invalid={bad(turnover)} onChange={(e) => setTurnover(e.target.value)} onBlur={() => setTurnover(tidy)} />
          </span>
        </label>
        <Slider id={`${id}-turnover-r`} name="turnoverRange" label="Turnover slider" max={TURNOVER_MAX} value={pounds(parseMoney(turnover))} onChange={(v) => setTurnover(commas(v))} />
        <label className="ct-money" htmlFor={`${id}-expenses`}>
          <span>Allowable expenses</span>
          <span className="ct-money-input">
            <span aria-hidden>£</span>
            <input
              id={`${id}-expenses`}
              name="expenses"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={expenses}
              disabled={useAllowance}
              aria-invalid={bad(expenses)}
              onChange={(e) => setExpenses(e.target.value)}
              onBlur={() => setExpenses(tidy)}
            />
          </span>
        </label>
        <Slider id={`${id}-expenses-r`} name="expensesRange" label="Expenses slider" max={EXPENSES_MAX} value={pounds(parseMoney(expenses))} disabled={useAllowance} onChange={(v) => setExpenses(commas(v))} />
        <label className="tx-check" htmlFor={`${id}-ta`}>
          <input id={`${id}-ta`} name="tradingAllowance" type="checkbox" checked={useAllowance} onChange={(e) => setUseAllowance(e.target.checked)} />
          <span>Use the £1,000 trading allowance instead of expenses</span>
        </label>
        {r && r.tradingAllowanceSaves > 0 ? (
          <p className="tx-hint-allowance">
            Using the £1,000 trading allowance instead would save you about <b>{money(r.tradingAllowanceSaves)}</b>.
          </p>
        ) : null}
      </fieldset>

      <fieldset className="ct-field ct-step">
        <legend>
          <span className="ct-step-n num" aria-hidden="true">
            3
          </span>
          <span>
            Other income (optional)
            <span className="ct-hint">A job or a pension taxed through PAYE. It can move your profit into a higher band.</span>
          </span>
        </legend>
        <label className="ct-money" htmlFor={`${id}-other`}>
          <span>Wages or pension</span>
          <span className="ct-money-input">
            <span aria-hidden>£</span>
            <input id={`${id}-other`} name="otherIncome" type="text" inputMode="decimal" autoComplete="off" placeholder="0" value={other} aria-invalid={bad(other)} onChange={(e) => setOther(e.target.value)} onBlur={() => setOther(tidy)} />
          </span>
        </label>
      </fieldset>

      <div className="ct-step ct-step-answer tx-answer" id={`${id}-answer`} ref={answerRef}>
        <p className="ct-step-h">
          <span className="ct-step-n num" aria-hidden="true">
            4
          </span>
          Your estimate
        </p>
        <p className="tx-sr" role="status" aria-atomic="true">
          {status}
        </p>

        {!r ? (
          <div className="ct-result tx-empty">
            <ExamplePreview year={year} region={region} pick={pick} />
            <p className="tx-empty-h">Enter your turnover to see your estimate. It updates as you type.</p>
            <p className="tx-empty-sub">Or start from an example:</p>
            <div className="tx-examples" onMouseLeave={() => setPick(null)}>
              {EXAMPLES.map((e, i) => (
                <button
                  key={e.name}
                  type="button"
                  className="tx-example"
                  data-name={e.name}
                  onMouseEnter={() => setPick(i)}
                  onFocus={() => setPick(i)}
                  onBlur={() => setPick(null)}
                  onClick={() => {
                    setTurnover(commas(e.turnover));
                    setExpenses(commas(e.expenses));
                    setUseAllowance(false);
                    setPick(null);
                  }}
                >
                  <b>{e.name}</b>
                  <span className="num">
                    £{e.turnover / 1000}k in, £{e.expenses / 1000}k costs
                  </span>
                </button>
              ))}
            </div>
            <p className="tx-small">Example figures to try the calculator, not averages for these jobs.</p>
          </div>
        ) : (
          <>
            <div className="tx-result">
              <div className="tx-top" aria-hidden="true">
                <span className="tx-top-label">{r.total === 0 ? 'Nothing to pay' : `Set aside for ${y.label}`}</span>
                <span key={r.total} className="tx-headline num">
                  {money(r.total)}
                </span>
                {r.total > 0 ? <span className="tx-month">That’s about {money(r.monthly)} a month</span> : null}
              </div>
              {r.profit > 0 ? (
                <ShareRing
                  keep={r.keep}
                  tax={r.incomeTax}
                  ni={r.class4 + r.class2}
                  label={`Of your ${money(r.profit)} profit: you keep ${money(r.keep)}, Income Tax ${money(r.incomeTax)}, National Insurance ${money(r.class4 + r.class2)}.`}
                />
              ) : null}
              <dl className="tx-stats">
                <div>
                  <dt>You keep</dt>
                  <dd className="num">{money(r.keep)}</dd>
                </div>
                <div>
                  <dt>Income Tax</dt>
                  <dd className="num">{money(r.incomeTax)}</dd>
                </div>
                <div>
                  <dt>National Insurance</dt>
                  <dd className="num">{money(r.class4 + r.class2)}</dd>
                </div>
                <div>
                  <dt>Tax on your profit</dt>
                  <dd className="num">{pct1(r.total, r.profit)}</dd>
                </div>
              </dl>
            </div>

            {r.loss > 0 ? (
              <p className="tx-note">
                That’s a loss of {money(r.loss)}, so there’s no Income Tax or Class 4 National Insurance on this business for the year. You may be able to set the loss against other income: ask your accountant.
              </p>
            ) : null}

            {r.profit > 0 ? <ProfitLadder profit={r.profit} bands={r.bands} /> : null}

            <details className="tx-workings">
              <summary>How we worked it out</summary>
              <dl className="tx-steps">
                <div>
                  <dt>Turnover</dt>
                  <dd className="num">{money(parseMoney(turnover))}</dd>
                </div>
                <div>
                  <dt>{useAllowance ? 'Less the trading allowance' : 'Less expenses'}</dt>
                  <dd className="num">−{money(useAllowance ? y.tradingAllowance * 100 : parseMoney(expenses))}</dd>
                </div>
                <div className="tx-sum">
                  <dt>Profit</dt>
                  <dd className="num">{money(r.profit)}</dd>
                </div>
                {r.profit > 0 ? (
                  <div className="tx-sub">
                    <dt>{r.allowanceReduced ? 'Tax-free personal allowance (reduced over £100,000)' : 'Tax-free personal allowance'}</dt>
                    <dd className="num">{money(r.personalAllowance)}</dd>
                  </div>
                ) : null}
                {r.bands.map((b) => (
                  <div key={b.name}>
                    <dt>
                      Income Tax: {b.name.toLowerCase()} {b.rate}% on {money(b.taxed)}
                    </dt>
                    <dd className="num">{money(b.amount)}</dd>
                  </div>
                ))}
                {r.bands.length > 1 ? (
                  <div className="tx-sub tx-subtotal">
                    <dt>Income Tax in total</dt>
                    <dd className="num">{money(r.incomeTax)}</dd>
                  </div>
                ) : null}
                {r.class4Parts.map((p) => (
                  <div key={p.rate}>
                    <dt>
                      Class 4 National Insurance {p.rate}% on {money(p.taxed)}
                    </dt>
                    <dd className="num">{money(p.amount)}</dd>
                  </div>
                ))}
                {r.class2 > 0 ? (
                  <div>
                    <dt>Class 2 National Insurance, {money(r.class2Weekly, true)} a week</dt>
                    <dd className="num">{money(r.class2, true)}</dd>
                  </div>
                ) : null}
                <div className="tx-sum tx-total">
                  <dt>Total to pay for {y.label}</dt>
                  <dd className="num">{money(r.total)}</dd>
                </div>
              </dl>
            </details>
            {r.taxOnOtherIncome > 0 ? <p className="tx-small">Shows only the extra tax on your business. It assumes your employer or pension took the right tax on your other income.</p> : null}

            {r.total > 0 ? (
              <div className="tx-when">
                <p className="tx-when-h">When you pay</p>
                <ol>
                  <li>
                    <Tile iso={r.when.firstPayment} />
                    <span className="tx-when-body">
                      <time dateTime={r.when.firstPayment}>{longDate(r.when.firstPayment)}</time>
                      <span>
                        {money(r.total)} for {y.label}
                        {r.paymentsOnAccount.needed ? (
                          <>
                            , plus {money(r.paymentsOnAccount.each)}, the first payment on account for {nextYearLabel(y.label)}
                          </>
                        ) : null}
                      </span>
                    </span>
                    <b className="tx-when-amt num">{money(r.total + (r.paymentsOnAccount.needed ? r.paymentsOnAccount.each : 0))}</b>
                  </li>
                  {r.paymentsOnAccount.needed ? (
                    <li>
                      <Tile iso={r.when.secondPayment} />
                      <span className="tx-when-body">
                        <time dateTime={r.when.secondPayment}>{longDate(r.when.secondPayment)}</time>
                        <span>The second payment on account</span>
                      </span>
                      <b className="tx-when-amt num">{money(r.paymentsOnAccount.each)}</b>
                    </li>
                  ) : null}
                </ol>
                {past ? (
                  <p className="tx-past">
                    These dates have passed. If this tax is still unpaid, HMRC adds interest from the due date and may charge late payment penalties.
                  </p>
                ) : null}
                <p className="tx-small">
                  {r.paymentsOnAccount.needed
                    ? `Payments on account are advance payments towards next year, each half of this year’s bill${r.class2 > 0 ? ' (not counting Class 2)' : ''}. If you already made payments on account for ${y.label}, take them off the January figure.`
                    : r.paymentsOnAccount.reason === 'small'
                      ? 'No payments on account: your bill is £1,000 or less.'
                      : 'No payments on account: 80% or more of your tax is taken through PAYE.'}{' '}
                  {guideHref ? <a href={guideHref}>Payments on account explained</a> : null}
                </p>
              </div>
            ) : null}
          </>
        )}

        <details className="tx-left-out">
          <summary>What this estimate doesn’t include</summary>
          <p>
            Student loan repayments, the High Income Child Benefit Charge, pension payments, losses from earlier years, savings interest and dividends, Marriage Allowance and voluntary Class 2 National Insurance (from 2024 to 2025 it is voluntary; for earlier years it is included). It’s an estimate, not advice.
          </p>
        </details>
      </div>

      <div className="tx-pin" hidden={!r || answerOnScreen}>
        <span>
          {r && r.total > 0 ? (
            <>
              Set aside about <b className="num">{money(r.total)}</b>
            </>
          ) : (
            'Nothing to pay on these figures'
          )}
        </span>
        <a href={`#${id}-answer`}>
          See breakdown <span aria-hidden="true">↓</span>
        </a>
      </div>
    </form>
  );
}

/** Example businesses for the first view. The first is the one the old "Try an example" button used. */
const EXAMPLES = [
  { name: 'Cleaner', turnover: 38_000, expenses: 8_000 },
  { name: 'Electrician', turnover: 62_000, expenses: 14_000 },
  { name: 'Photographer', turnover: 24_000, expenses: 5_000 },
  { name: 'Consultant', turnover: 95_000, expenses: 6_000 },
] as const;

/**
 * The navy answer card in the empty state, showing an example worked out with the real maths. It moves through the
 * examples on its own (not with reduced motion), and shows the one being pointed at. Hidden from screen readers:
 * the buttons under it say the same thing.
 */
function ExamplePreview({ year, region, pick }: { year: string; region: Region; pick: number | null }): React.JSX.Element {
  const [auto, setAuto] = useState(0);
  useEffect(() => {
    if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setAuto((a) => (a + 1) % EXAMPLES.length), 3200);
    return () => clearInterval(t);
  }, []);
  const ex = EXAMPLES[pick ?? auto]!;
  const r = estimateTax({ year, region, turnover: ex.turnover * 100, expenses: ex.expenses * 100 });
  return (
    <div className="tx-result tx-preview" aria-hidden="true">
      <div className="tx-top">
        <span className="tx-top-label">
          <span className="tx-preview-tag">Example</span> {ex.name}, £{commas(ex.turnover)} in, £{commas(ex.expenses)} costs
        </span>
        <span key={ex.name} className="tx-preview-num num">
          {money(r.total)}
        </span>
        <span className="tx-month">to set aside, about {money(r.monthly)} a month</span>
      </div>
      <ShareRing keep={r.keep} tax={r.incomeTax} ni={r.class4} label="" />
      <span className="tx-preview-dots">
        {EXAMPLES.map((e, i) => (
          <i key={e.name} data-on={i === (pick ?? auto) ? 'true' : undefined} />
        ))}
      </span>
    </div>
  );
}

/** A slider under a money box, so you can drag as well as type. */
function Slider({ id, name, label, max, value, disabled, onChange }: { id: string; name: string; label: string; max: number; value: number; disabled?: boolean; onChange: (v: number) => void }): React.JSX.Element {
  const v = Math.min(max, Math.max(0, value));
  return (
    <label className="tx-range" htmlFor={id} style={{ ['--p' as string]: `${(v / max) * 100}%` }}>
      <span className="tx-sr">{label}</span>
      <input id={id} name={name} type="range" min={0} max={max} step={500} value={v} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="tx-range-ends" aria-hidden="true">
        <span>£0</span>
        <span>£{commas(max / 1000)}k+</span>
      </span>
    </label>
  );
}

/** "Jan / 31" calendar tile. */
function Tile({ iso }: { iso: string }): React.JSX.Element {
  const t = tile(iso);
  return (
    <span className="tx-tile" aria-hidden="true">
      <span>{t.month}</span>
      <b className="num">{t.day}</b>
    </span>
  );
}

/** How the profit splits across the tax-free allowance and each Income Tax band. */
function ProfitLadder({ profit, bands }: { profit: number; bands: Array<{ name: string; rate: number; taxed: number; amount: number }> }): React.JSX.Element {
  const taxed = bands.reduce((s, b) => s + b.taxed, 0);
  const free = Math.max(0, profit - taxed);
  const parts = [...(free > 0 ? [{ name: 'Tax-free', rate: 0, taxed: free, amount: 0 }] : []), ...bands.filter((b) => b.taxed > 0)];
  return (
    <div className="tx-ladder">
      <p className="tx-when-h">How your profit is taxed</p>
      <span className="tx-ladder-track" aria-hidden="true">
        {parts.map((p, i) => (
          <i key={p.name} data-step={Math.min(i, 5)} data-free={p.rate === 0 ? 'true' : undefined} style={{ flexGrow: p.taxed }} />
        ))}
      </span>
      <ul>
        {parts.map((p, i) => (
          <li key={p.name}>
            <i data-step={Math.min(i, 5)} data-free={p.rate === 0 ? 'true' : undefined} aria-hidden="true" />
            <span>
              {p.rate === 0 ? 'Tax-free' : `${p.name} ${p.rate}%`}
              <small className="num">{money(p.taxed)}</small>
            </span>
            <b className="num">{p.rate === 0 ? '£0' : money(p.amount)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

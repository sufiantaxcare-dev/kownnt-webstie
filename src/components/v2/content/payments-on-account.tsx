'use client';

/*
 * The interactive pieces in "Payments on account explained" (docs/NEW_PAGES_DESIGN.md, section 3):
 * - PoaCheck: "Do I have to make them?" Two yes/no questions, an answer straight away.
 * - PoaWorkout: type, tap an example or slide to last year's bill; see your two payments with their dates.
 * - FirstJanuary: why the first January is one and a half times the bill, with a slider to try any bill.
 * The rule itself is paymentsOnAccount() in lib/tax-estimate.ts. Styles: app/(v2)/new-pages.css (poa-*).
 * Tests: tests/site/payments-on-account.test.mjs.
 */

import { useId, useState } from 'react';
import { money, parseMoney, paymentsOnAccount } from '@/lib/tax-estimate';

/** Pounds, with pence only when there are some: £2,500 or £2,500.50. */
const gbp = (pence: number): string => money(pence, pence % 100 !== 0);
const commas = (n: number): string => n.toLocaleString('en-GB');

/** For the 2025 to 2026 bill: payments on account towards 2026 to 2027. */
const FIRST = { iso: '2027-01-31', text: '31 January 2027', month: 'Jan', day: '31' };
const SECOND = { iso: '2027-07-31', text: '31 July 2027', month: 'Jul', day: '31' };
const BILL_MAX = 30_000;
const EXAMPLE_BILLS = [2_000, 6_000, 12_000];

/** "Do I have to make payments on account?" Question two only appears when it matters. */
export function PoaCheck(): React.JSX.Element {
  const id = useId();
  const [over, setOver] = useState<'yes' | 'no' | null>(null);
  const [paye, setPaye] = useState<'yes' | 'no' | null>(null);

  const verdict =
    over === 'no'
      ? { tone: 'free', head: 'No payments on account for you.', body: 'Your bill was £1,000 or less, so you pay it all by 31 January, with nothing in advance.' }
      : over === 'yes' && paye === 'yes'
        ? { tone: 'free', head: 'No payments on account for you.', body: 'Most of your tax is taken through PAYE, so you pay what’s left by 31 January.' }
        : over === 'yes' && paye === 'no'
          ? { tone: 'due', head: 'You’ll make payments on account.', body: 'Two of them, each half of your last bill: on 31 January and 31 July. Work out yours below.' }
          : null;

  return (
    <form className="poa-check" onSubmit={(e) => e.preventDefault()} aria-labelledby={`${id}-t`}>
      <p className="poa-work-tag">Quick check</p>
      <h3 id={`${id}-t`} className="poa-work-title">
        Do I have to make them?
      </h3>
      <fieldset className="poa-q">
        <legend>
          <span className="poa-q-n" aria-hidden="true">
            1
          </span>
          Was your last Self Assessment bill more than £1,000?
        </legend>
        <YesNo name="over1000" value={over} onChange={(v) => { setOver(v); if (v === 'no') setPaye(null); }} />
      </fieldset>
      {over === 'yes' ? (
        <fieldset className="poa-q poa-q-in">
          <legend>
            <span className="poa-q-n" aria-hidden="true">
              2
            </span>
            Was 80% or more of your tax taken through PAYE (your tax code at work or on a pension)?
          </legend>
          <YesNo name="paye" value={paye} onChange={setPaye} />
        </fieldset>
      ) : null}
      <div className="poa-verdict" role="status" aria-atomic="true" data-tone={verdict?.tone}>
        {verdict ? (
          <>
            <b>{verdict.head}</b> <span>{verdict.body}</span>
          </>
        ) : (
          <span className="poa-verdict-wait">Answer {over === 'yes' ? 'the second question' : 'the question'} to see.</span>
        )}
      </div>
    </form>
  );
}

function YesNo({ name, value, onChange }: { name: string; value: 'yes' | 'no' | null; onChange: (v: 'yes' | 'no') => void }): React.JSX.Element {
  return (
    <div className="ct-seg tx-seg2 poa-yesno">
      {(['yes', 'no'] as const).map((v) => (
        <label key={v}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
          <span>{v === 'yes' ? 'Yes' : 'No'}</span>
        </label>
      ))}
    </div>
  );
}

export function PoaWorkout(): React.JSX.Element {
  const id = useId();
  const [bill, setBill] = useState('');
  const [paye, setPaye] = useState<'less' | 'most'>('less');
  const [firstYear, setFirstYear] = useState(false);
  const pence = parseMoney(bill);
  const r = pence > 0 ? paymentsOnAccount(pence, paye === 'most') : null;
  const pounds = Math.round(pence / 100);
  const slider = Math.min(BILL_MAX, pounds);

  const status = !r
    ? 'Enter last year’s bill to see your payments.'
    : r.needed
      ? `Two payments on account of ${gbp(r.each)}, on ${FIRST.text} and ${SECOND.text}.`
      : 'You don’t need to make payments on account.';

  return (
    <form className="poa-work" onSubmit={(e) => e.preventDefault()} aria-labelledby={`${id}-t`} noValidate>
      <p className="poa-work-tag">Work it out</p>
      <h3 id={`${id}-t`} className="poa-work-title">
        Your payments on account for 2026 to 2027
      </h3>
      <div className="poa-work-grid">
        <div className="poa-work-inputs">
          <label className="ct-money poa-money" htmlFor={`${id}-bill`}>
            <span>
              Your 2025 to 2026 Self Assessment bill
              <span className="ct-hint">Income Tax and Class 4 National Insurance, not Class 2, student loan or Capital Gains Tax.</span>
            </span>
            <span className="ct-money-input">
              <span aria-hidden>£</span>
              <input
                id={`${id}-bill`}
                name="lastBill"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={bill}
                onChange={(e) => setBill(e.target.value)}
                onBlur={() => setBill((b) => (parseMoney(b) > 0 ? (parseMoney(b) / 100).toLocaleString('en-GB', { maximumFractionDigits: 2 }) : b))}
              />
            </span>
          </label>
          <label className="tx-range" htmlFor={`${id}-range`} style={{ ['--p' as string]: `${(slider / BILL_MAX) * 100}%` }}>
            <span className="tx-sr">Last year’s bill, slider</span>
            <input id={`${id}-range`} name="lastBillRange" type="range" min={0} max={BILL_MAX} step={100} value={slider} onChange={(e) => setBill(commas(Number(e.target.value)))} />
            <span className="tx-range-ends" aria-hidden="true">
              <span>£0</span>
              <span>£30k+</span>
            </span>
          </label>
          <div className="poa-examples">
            <span>Try:</span>
            {EXAMPLE_BILLS.map((b) => (
              <button key={b} type="button" className="poa-example" data-on={pounds === b ? 'true' : undefined} onClick={() => setBill(commas(b))}>
                £{commas(b)}
              </button>
            ))}
          </div>
          <fieldset className="poa-paye">
            <legend>How much of your total tax was taken through PAYE (your tax code)?</legend>
            <div className="ct-seg tx-seg2">
              <label>
                <input type="radio" name="paye" value="less" checked={paye === 'less'} onChange={() => setPaye('less')} />
                <span>Less than 80%</span>
              </label>
              <label>
                <input type="radio" name="paye" value="most" checked={paye === 'most'} onChange={() => setPaye('most')} />
                <span>80% or more</span>
              </label>
            </div>
          </fieldset>
          <label className="tx-check" htmlFor={`${id}-first`}>
            <input id={`${id}-first`} name="firstYear" type="checkbox" checked={firstYear} onChange={(e) => setFirstYear(e.target.checked)} />
            <span>This is my first tax return (no payments on account made for 2025 to 2026)</span>
          </label>
        </div>

        <div className="poa-out">
          <p className="tx-sr" role="status" aria-atomic="true">
            {status}
          </p>
          <div className="poa-result" aria-hidden="true">
            {!r ? (
              <div className="poa-empty">
                <span className="poa-empty-tiles">
                  <Tile d={FIRST} />
                  <Tile d={SECOND} />
                </span>
                <p>Enter last year’s bill to see your payments. Or tap an example.</p>
              </div>
            ) : r.needed ? (
              <>
                <div className="poa-total">
                  <span className="poa-total-label">Towards 2026 to 2027</span>
                  <b key={r.each} className="num">
                    {gbp(r.each * 2)}
                  </b>
                  <span>in two payments of {gbp(r.each)}</span>
                </div>
                <ol>
                  <li>
                    <Tile d={FIRST} />
                    <span className="poa-pay">
                      <time dateTime={FIRST.iso}>{FIRST.text}</time>
                      <span>
                        {firstYear ? `Your ${gbp(pence)} bill for 2025 to 2026, plus the first payment on account` : 'The first payment on account, plus anything still owed for 2025 to 2026'}
                      </span>
                    </span>
                    <b className="num">{gbp(firstYear ? pence + r.each : r.each)}</b>
                  </li>
                  <li>
                    <Tile d={SECOND} />
                    <span className="poa-pay">
                      <time dateTime={SECOND.iso}>{SECOND.text}</time>
                      <span>The second payment on account</span>
                    </span>
                    <b className="num">{gbp(r.each)}</b>
                  </li>
                </ol>
                {firstYear ? <p className="poa-first-note">First year: 31 January is one and a half times your bill. Plan for it.</p> : null}
              </>
            ) : (
              <div className="poa-none">
                <b>You don’t need to make payments on account.</b>{' '}
                {r.reason === 'small'
                  ? 'Your bill was £1,000 or less. Pay the whole bill by 31 January 2027.'
                  : 'At least 80% of your tax was taken through PAYE. Pay what’s left by 31 January 2027.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

function Tile({ d }: { d: { month: string; day: string } }): React.JSX.Element {
  return (
    <span className="tx-tile" aria-hidden="true">
      <span>{d.month}</span>
      <b className="num">{d.day}</b>
    </span>
  );
}

/** 31 January carries 150% of the bill, 31 July 50%. The slider shows it stays that way for any bill. */
export function FirstJanuary(): React.JSX.Element {
  const id = useId();
  const [bill, setBill] = useState(6000);
  const half = Math.floor((bill * 100) / 2);
  const billP = bill * 100;
  return (
    <figure className="poa-first">
      <label className="poa-first-try" htmlFor={`${id}-b`} style={{ ['--p' as string]: `${((bill - 1500) / (30000 - 1500)) * 100}%` }}>
        <span>
          Try a bill of <b className="num">{gbp(billP)}</b>
        </span>
        <input id={`${id}-b`} name="exampleBill" type="range" min={1500} max={30000} step={500} value={bill} onChange={(e) => setBill(Number(e.target.value))} />
      </label>
      <div className="poa-first-cols" aria-hidden="true">
        <div className="poa-col">
          <p className="poa-col-date">31 January 2027</p>
          <div className="poa-stack" style={{ '--h': '150' } as React.CSSProperties}>
            <span className="poa-seg poa-seg-next" style={{ flexGrow: 1 }}>
              {gbp(half)} first payment towards next year (50%)
            </span>
            <span className="poa-seg poa-seg-bill" style={{ flexGrow: 2 }}>
              {gbp(billP)} this year’s bill (100%)
            </span>
          </div>
          <p className="poa-col-total num">
            {gbp(billP + half)} = 150%
          </p>
        </div>
        <div className="poa-col">
          <p className="poa-col-date">31 July 2027</p>
          <div className="poa-stack" style={{ '--h': '50' } as React.CSSProperties}>
            <span className="poa-seg poa-seg-next" style={{ flexGrow: 1 }}>
              {gbp(half)} (50%)
            </span>
          </div>
          <p className="poa-col-total num">{gbp(half)} = 50%</p>
        </div>
      </div>
      <figcaption>
        In your first year, 31 January brings this year’s whole bill ({gbp(billP)} here) plus the first payment on account towards next year ({gbp(half)}): {gbp(billP + half)}, or 150% of the bill, on one
        day. The second {gbp(half)} follows on 31 July.
      </figcaption>
    </figure>
  );
}

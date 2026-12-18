'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { VAT_RATES, badAmount, calcVat, formatPounds, parseAmount, vatFraction, type VatMode } from '@/lib/vat';

/*
 * VAT calculator (free tool). Same look and motion as the tax calculator: numbered steps on the left, a navy answer
 * card that updates as you type. Before anything is typed, an example card moves through the examples on its own,
 * and the example buttons preview on hover or focus and fill the whole form on click. On a phone a slim bar pinned to
 * the bottom shows the answer until the answer card itself is on screen.
 * Add VAT to a price, or take it off a price that already includes it, at 20%, 5% or 0%.
 * Styles: app/(v2)/new-pages.css (vc-*, reusing tx-*). Tests: tests/site/vat-calculator.test.mjs.
 */

const EXAMPLES = [
  { label: '£100', value: '100', mode: 'add', pct: 20, sub: 'Add 20% VAT' },
  { label: '£49.99', value: '49.99', mode: 'remove', pct: 20, sub: 'Take 20% VAT off' },
  { label: '£250', value: '250', mode: 'add', pct: 5, sub: 'Add 5% VAT' },
  { label: '£1,200', value: '1,200', mode: 'remove', pct: 20, sub: 'Take 20% VAT off' },
] as const;
type Example = (typeof EXAMPLES)[number];

/** Slider end, in pounds. Typed amounts above it still work; the slider just sits at its end. */
const SLIDER_MAX = 5_000;

/** The figures for one example, worked out with the real maths. */
function exampleResult(x: Example): { r: ReturnType<typeof calcVat>; headline: number } {
  const r = calcVat({ mode: x.mode, pct: x.pct, amount: parseAmount(x.value) });
  return { r, headline: x.mode === 'add' ? r.gross : r.net };
}

/** Price and VAT as one bar. */
function SplitBar({ net, gross, label }: { net: number; gross: number; label?: string }): React.JSX.Element {
  const share = gross > 0 ? Math.round((net / gross) * 1000) / 10 : 100;
  return (
    <div className="vc-bar" role={label ? 'img' : undefined} aria-label={label}>
      <span className="vc-bar-net" style={{ width: `${share}%` }} />
      <span className="vc-bar-vat" style={{ width: `${100 - share}%` }} />
    </div>
  );
}

/**
 * The navy answer card in the empty state, showing an example worked out with the real maths. It moves through the
 * examples on its own (not with reduced motion), and shows the one being pointed at. Hidden from screen readers:
 * the buttons under it say the same thing.
 */
function ExamplePreview({ pick }: { pick: number | null }): React.JSX.Element {
  const [auto, setAuto] = useState(0);
  useEffect(() => {
    if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setAuto((a) => (a + 1) % EXAMPLES.length), 3200);
    return () => clearInterval(t);
  }, []);
  const i = pick ?? auto;
  const x = EXAMPLES[i]!;
  const { r, headline } = exampleResult(x);
  return (
    <div className="tx-result tx-preview vc-result vc-preview" aria-hidden="true">
      <div className="tx-top">
        <span className="tx-top-label">
          <span className="tx-preview-tag">Example</span> {x.mode === 'add' ? `${x.label} plus ${x.pct}% VAT` : `${x.label} including ${x.pct}% VAT`}
        </span>
        <span key={x.label} className="tx-preview-num num">
          {formatPounds(headline)}
        </span>
        <span className="tx-month">{x.mode === 'add' ? `${formatPounds(r.vat)} VAT on top` : `${formatPounds(r.vat)} of it is VAT`}</span>
      </div>
      <SplitBar key={`bar-${x.label}`} net={r.net} gross={r.gross} />
      <span className="tx-preview-dots">
        {EXAMPLES.map((e, j) => (
          <i key={e.label} data-on={j === i ? 'true' : undefined} />
        ))}
      </span>
    </div>
  );
}

/** "1234.5" → "1,234.50" when the box loses focus. Leaves anything that isn't an amount alone. */
function tidy(text: string): string {
  if (text.trim() === '' || badAmount(text)) return text;
  return formatPounds(parseAmount(text)).slice(1);
}

export function VatCalculator(): React.JSX.Element {
  const id = useId();
  const [mode, setMode] = useState<VatMode>('add');
  const [pct, setPct] = useState<number>(20);
  const [amount, setAmount] = useState('');
  /** The example button being pointed at or focused, shown in the preview. */
  const [pick, setPick] = useState<number | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const [answerOnScreen, setAnswerOnScreen] = useState(false);
  useEffect(() => {
    const el = answerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setAnswerOnScreen(Boolean(e?.isIntersecting)), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const applyExample = (x: Example): void => {
    setMode(x.mode);
    setPct(x.pct);
    setAmount(x.value);
    setPick(null);
  };

  const pence = parseAmount(amount);
  const invalid = badAmount(amount);
  const r = pence > 0 && !invalid ? calcVat({ mode, pct, amount: pence }) : null;
  const rate = VAT_RATES.find((x) => x.pct === pct)!;
  const fraction = vatFraction(pct);
  const headline = r ? (mode === 'add' ? r.gross : r.net) : 0;
  const status = !r
    ? 'Enter an amount to see the VAT.'
    : mode === 'add'
      ? `${formatPounds(r.net)} plus ${pct}% VAT of ${formatPounds(r.vat)} is ${formatPounds(r.gross)}.`
      : `${formatPounds(r.gross)} including ${pct}% VAT is ${formatPounds(r.net)} plus ${formatPounds(r.vat)} VAT.`;
  const sliderValue = Math.min(SLIDER_MAX, Math.round(pence / 100));

  return (
    <form className="ct-tool tx-tool vc-tool" onSubmit={(e) => e.preventDefault()} aria-labelledby={`${id}-t`} noValidate>
      <h2 id={`${id}-t`} className="ct-tool-title">
        Work out the VAT
      </h2>

      <fieldset className="ct-field ct-step">
        <legend>
          <span className="ct-step-n num" aria-hidden="true">
            1
          </span>
          <span>What do you want to do?</span>
        </legend>
        <div className="ct-seg vc-modes" role="radiogroup" aria-label="Add or take off VAT">
          {(
            [
              ['add', 'Add VAT', 'to a price without VAT'],
              ['remove', 'Take VAT off', 'a price that includes VAT'],
            ] as const
          ).map(([v, l, s]) => (
            <label key={v}>
              <input type="radio" name="mode" value={v} checked={mode === v} onChange={() => setMode(v)} />
              <span>
                {l}
                <small>{s}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="ct-field ct-step">
        <legend>
          <span className="ct-step-n num" aria-hidden="true">
            2
          </span>
          <span>
            VAT rate
            <span className="ct-hint">Most goods and services are 20%.</span>
          </span>
        </legend>
        <div className="ct-seg vc-rates" role="radiogroup" aria-label="VAT rate">
          {VAT_RATES.map((x) => (
            <label key={x.key}>
              <input type="radio" name="rate" value={String(x.pct)} checked={pct === x.pct} onChange={() => setPct(x.pct)} />
              <span>
                {x.pct}%<small>{x.short}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="ct-field ct-step">
        <legend>
          <span className="ct-step-n num" aria-hidden="true">
            3
          </span>
          <span>The amount</span>
        </legend>
        <label className="ct-money" htmlFor={`${id}-amount`}>
          <span>{mode === 'add' ? 'Price without VAT' : 'Price including VAT'}</span>
          <span className="ct-money-input">
            <span aria-hidden>£</span>
            <input
              id={`${id}-amount`}
              name="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={amount}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? `${id}-bad` : undefined}
              onChange={(e) => setAmount(e.target.value)}
              onBlur={() => setAmount(tidy)}
            />
          </span>
        </label>
        <label className="tx-range" htmlFor={`${id}-range`} style={{ ['--p' as string]: `${(sliderValue / SLIDER_MAX) * 100}%` }}>
          <span className="tx-sr">Amount slider</span>
          <input id={`${id}-range`} name="amountRange" type="range" min={0} max={SLIDER_MAX} step={5} value={sliderValue} onChange={(e) => setAmount(Number(e.target.value).toLocaleString('en-GB'))} />
          <span className="tx-range-ends" aria-hidden="true">
            <span>£0</span>
            <span>£5k+</span>
          </span>
        </label>
        {invalid ? (
          <p className="vc-bad" id={`${id}-bad`}>
            Enter an amount in pounds, like 120 or 49.99.
          </p>
        ) : null}
      </fieldset>

      <div className="ct-step ct-step-answer tx-answer vc-answer" id={`${id}-answer`} ref={answerRef}>
        <p className="ct-step-h">
          <span className="ct-step-n num" aria-hidden="true">
            4
          </span>
          <span>Your answer</span>
        </p>
        <p className="tx-sr" role="status" aria-atomic="true">
          {status}
        </p>
        {!r ? (
          <>
            <ExamplePreview pick={pick} />
            <div className="ct-result tx-empty">
              <p className="tx-empty-h">Enter an amount to see the VAT. It updates as you type.</p>
              <p className="tx-empty-sub">Or start from an example:</p>
              <div className="tx-examples vc-examples" onMouseLeave={() => setPick(null)}>
                {EXAMPLES.map((x, i) => (
                  <button
                    key={x.value}
                    type="button"
                    className="tx-example"
                    data-name={x.label}
                    onMouseEnter={() => setPick(i)}
                    onFocus={() => setPick(i)}
                    onBlur={() => setPick(null)}
                    onClick={() => applyExample(x)}
                  >
                    <b className="num">{x.label}</b>
                    <span>{x.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="tx-result vc-result">
              <div className="tx-top" aria-hidden="true">
                <span className="tx-top-label">{mode === 'add' ? `Price including ${pct}% VAT` : 'Price without VAT'}</span>
                <span key={`${mode}-${pct}-${headline}`} className="tx-headline num">
                  {formatPounds(headline)}
                </span>
                <span className="tx-month">
                  {mode === 'add' ? `${formatPounds(r.net)} + ${formatPounds(r.vat)} VAT` : `${formatPounds(r.gross)} − ${formatPounds(r.vat)} VAT`}
                </span>
              </div>
              <SplitBar net={r.net} gross={r.gross} label={`${formatPounds(r.net)} is the price without VAT and ${formatPounds(r.vat)} is VAT, making ${formatPounds(r.gross)}.`} />
              <dl className="tx-stats vc-stats">
                <div>
                  <dt>Without VAT</dt>
                  <dd className="num">{formatPounds(r.net)}</dd>
                </div>
                <div>
                  <dt>VAT at {pct}%</dt>
                  <dd className="num">{formatPounds(r.vat)}</dd>
                </div>
                <div>
                  <dt>Including VAT</dt>
                  <dd className="num">{formatPounds(r.gross)}</dd>
                </div>
              </dl>
            </div>
            {pct === 0 ? (
              <p className="tx-note">
                Zero-rated means VAT is charged at 0%, so the price stays the same. It isn’t the same as exempt: you still record zero-rated sales on your VAT return.
              </p>
            ) : mode === 'remove' && fraction ? (
              <p className="tx-note">
                At {pct}%, the VAT is {fraction} of a price that includes VAT. That’s why taking {pct}% off doesn’t give the right answer.
              </p>
            ) : (
              <p className="tx-note">
                {rate.label}: {pct}% of the price without VAT, rounded to the nearest penny.
              </p>
            )}
          </>
        )}
      </div>

      <div className="tx-pin vc-pin" hidden={!r || answerOnScreen}>
        <span>
          {mode === 'add' ? 'Including VAT' : 'Without VAT'} <b className="num">{formatPounds(headline)}</b>
        </span>
        <a href={`#${id}-answer`}>
          See breakdown <span aria-hidden="true">↓</span>
        </a>
      </div>
    </form>
  );
}

'use client';

// New-design copy of components/mtd-checker.tsx (14 Dec 2026): same rules and logic, ct-* classes.
// 18 Dec 2026: same motion as the tax calculator (example card, example buttons, sliders, a big start date with a
// countdown, a bar pinned to the bottom on phones). Tests: tests/site/mtd-checker.test.mjs and content-pages.test.mjs.

import { useEffect, useId, useRef, useState } from 'react';

/*
 * When does Making Tax Digital for Income Tax start for me?
 *
 * The rule (GOV.UK, "Find out if and when you need to use Making Tax Digital
 * for Income Tax"): add up your gross income from self-employment and UK
 * property - before expenses - for a tax year. If it is over the threshold,
 * MTD starts from the 6 April after that year's return is due:
 *   2024 to 2025 over £50,000 -> from 6 April 2026
 *   2025 to 2026 over £30,000 -> from 6 April 2027
 *   2026 to 2027 over £20,000 -> from 6 April 2028
 * Wages, pensions, savings interest and dividends do not count. Some people
 * are exempt (for example digitally excluded). Partnerships are not in yet.
 */

type Kind = 'self' | 'property' | 'both';

const STAGES = [
  { year: '2024 to 2025', threshold: 50_000, starts: '6 April 2026' },
  { year: '2025 to 2026', threshold: 30_000, starts: '6 April 2027' },
  { year: '2026 to 2027', threshold: 20_000, starts: '6 April 2028' },
] as const;

const gbp = (n: number): string => `£${n.toLocaleString('en-GB')}`;
/** Slider end, in pounds. Typed amounts above it still work; the slider just sits at its end. */
const SLIDER_MAX = 100_000;
/** "6 April 2027" → that day, local time. */
const startDate = (starts: string): Date => new Date(Number(starts.slice(-4)), 3, 6);

const EXAMPLES: ReadonlyArray<{ name: string; sub: string; kind: Kind; values: [string, string, string] }> = [
  { name: 'Plumber', sub: '£58k in 2024 to 2025', kind: 'self', values: ['58,000', '', ''] },
  { name: 'Landlord', sub: '£34k rent in 2025 to 2026', kind: 'property', values: ['', '34,000', ''] },
  { name: 'Hairdresser', sub: '£24k in 2026 to 2027', kind: 'self', values: ['', '', '24,000'] },
  { name: 'Tutor', sub: '£18k a year', kind: 'self', values: ['18,000', '18,000', '18,000'] },
];

function parse(v: string): number | null {
  const clean = v.replace(/[£,\s]/g, '');
  if (clean === '') return null;
  const n = Number(clean);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

type Result =
  | { tone: 'now' | 'soon' | 'later'; title: string; body: string; stage: number }
  | { tone: 'clear'; title: string; body: string; stage: -1 };

function work(incomes: Array<number | null>): Result | null {
  const known = incomes.filter((n): n is number => n !== null);
  if (known.length === 0) return null;
  for (let i = 0; i < STAGES.length; i++) {
    const income = incomes[i];
    const s = STAGES[i]!;
    if (income != null && income > s.threshold) {
      const tone = i === 0 ? 'now' : i === 1 ? 'soon' : 'later';
      return {
        tone,
        stage: i,
        title: i === 0 ? 'Making Tax Digital applies to you already' : `Making Tax Digital starts for you on ${s.starts}`,
        body: `Your qualifying income of ${gbp(income)} for ${s.year} is over the ${gbp(s.threshold)} limit. ${
          i === 0
            ? 'You should already be keeping digital records and sending quarterly updates. If you have not signed up, do it now.'
            : 'From that date you keep digital records and send HMRC a short update every three months, through software that works with Making Tax Digital.'
        }`,
      };
    }
  }
  return {
    tone: 'clear',
    stage: -1,
    title: 'Not yet, on the figures you gave',
    body: 'Your qualifying income is not over the limit for any year you entered. Check again each year: the limit falls to £20,000 from April 2028.',
  };
}

/** The big headline for an answer: the start date, or "Not yet". */
function big(result: Result): { label: string; headline: string } {
  if (result.stage < 0) return { label: 'Making Tax Digital, on the figures you gave', headline: 'Not yet' };
  const s = STAGES[result.stage]!;
  return result.stage === 0
    ? { label: 'Making Tax Digital applies to you already, from', headline: s.starts }
    : { label: 'Making Tax Digital starts for you on', headline: s.starts };
}

/** Income against the limit for the year that decides the answer (or the last year entered). */
function LimitBar({ incomes, result }: { incomes: Array<number | null>; result: Result }): React.JSX.Element | null {
  const i = result.stage >= 0 ? result.stage : incomes.reduce<number>((last, n, j) => (n != null ? j : last), -1);
  if (i < 0) return null;
  const s = STAGES[i]!;
  const income = incomes[i] ?? 0;
  const top = Math.max(income, s.threshold) * 1.15;
  const over = income > s.threshold;
  return (
    <div
      className="mtd-bar"
      role="img"
      data-over={over ? 'true' : undefined}
      aria-label={`${gbp(income)} in ${s.year}, ${over ? 'over' : 'not over'} the ${gbp(s.threshold)} limit for ${s.starts}.`}
      style={{ ['--v' as string]: `${(income / top) * 100}%`, ['--t' as string]: `${(s.threshold / top) * 100}%` }}
    >
      <span className="mtd-bar-fill" />
      <span className="mtd-bar-limit" />
      <span className="mtd-bar-key" aria-hidden="true">
        <span>
          {gbp(income)} in {s.year}
        </span>
        <span>Limit {gbp(s.threshold)}</span>
      </span>
    </div>
  );
}

/** The navy example card before anything is typed. Moves through the examples on its own (not with reduced motion). */
function ExamplePreview({ pick }: { pick: number | null }): React.JSX.Element {
  const [auto, setAuto] = useState(0);
  useEffect(() => {
    if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setAuto((a) => (a + 1) % EXAMPLES.length), 3200);
    return () => clearInterval(t);
  }, []);
  const i = pick ?? auto;
  const x = EXAMPLES[i]!;
  const r = work(x.values.map(parse))!;
  const b = big(r);
  return (
    <div className="tx-result tx-preview mtd-card mtd-preview" aria-hidden="true">
      <div className="tx-top">
        <span className="tx-top-label">
          <span className="tx-preview-tag">Example</span> {x.name}, {x.sub}
        </span>
        <span key={x.name} className="tx-preview-num num">
          {b.headline}
        </span>
        <span className="tx-month">{r.stage < 0 ? 'Under the limit for every year' : r.stage === 0 ? 'Already started' : 'is when they start'}</span>
      </div>
      <span className="tx-preview-dots">
        {EXAMPLES.map((e, j) => (
          <i key={e.name} data-on={j === i ? 'true' : undefined} />
        ))}
      </span>
    </div>
  );
}

export function MtdChecker(): React.JSX.Element {
  const id = useId();
  const [kind, setKind] = useState<Kind>('self');
  const [values, setValues] = useState(['', '', '']);
  const incomes = values.map(parse);
  const result = work(incomes);
  /** The example button being pointed at or focused, shown in the preview. */
  const [pick, setPick] = useState<number | null>(null);
  // Today, on the client only (the countdown would otherwise be fixed at build time).
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  const answerRef = useRef<HTMLDivElement>(null);
  const [answerOnScreen, setAnswerOnScreen] = useState(false);
  useEffect(() => {
    const el = answerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setAnswerOnScreen(Boolean(e?.isIntersecting)), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const setValue = (i: number, v: string): void => setValues((old) => old.map((x, j) => (j === i ? v : x)));
  const b = result ? big(result) : null;
  const days =
    result && result.stage >= 0 && today
      ? Math.round((startDate(STAGES[result.stage]!.starts).getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / 86_400_000)
      : null;
  const label = kind === 'self' ? 'self-employment turnover' : kind === 'property' ? 'rent received' : 'turnover plus rent received';

  /** Each start date's state on the timeline, from the same figures and rules as the answer. */
  const states = STAGES.map((st, i): 'start' | 'over' | 'under' | 'blank' => {
    const income = incomes[i];
    if (result && result.stage === i) return 'start';
    if (income == null) return 'blank';
    return income > st.threshold ? 'over' : 'under';
  });
  const at = result && result.stage >= 0 ? result.stage : -1;

  return (
    <form className="ct-tool" onSubmit={(e) => e.preventDefault()} aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="ct-tool-title">
        Check your start date
      </h2>

      <fieldset className="ct-field ct-step">
        <legend>
          <span className="ct-step-n num" aria-hidden="true">
            1
          </span>
          How do you earn your income?
        </legend>
        <div className="ct-seg">
          {(
            [
              ['self', 'Self-employed'],
              ['property', 'Landlord'],
              ['both', 'Both'],
            ] as const
          ).map(([v, l]) => (
            <label key={v}>
              <input type="radio" name={`${id}-kind`} value={v} checked={kind === v} onChange={() => setKind(v)} />
              <span>{l}</span>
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
            Your {label}, before expenses
            <span className="ct-hint">Leave a year blank if you don’t know it yet. Don’t include wages, pensions, interest or dividends.</span>
          </span>
        </legend>
        {STAGES.map((st, i) => {
          const v = Math.min(SLIDER_MAX, Math.max(0, incomes[i] ?? 0));
          return (
            <div key={st.year} className="mtd-year">
              <label className="ct-money">
                <span>{st.year} tax year</span>
                <span className="ct-money-input">
                  <span aria-hidden>£</span>
                  <input
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="0"
                    value={values[i]}
                    aria-invalid={values[i] !== '' && incomes[i] === null ? true : undefined}
                    onChange={(e) => setValue(i, e.target.value)}
                  />
                </span>
              </label>
              <label className="tx-range" htmlFor={`${id}-r${i}`} style={{ ['--p' as string]: `${(v / SLIDER_MAX) * 100}%` }}>
                <span className="tx-sr">{st.year} slider</span>
                <input id={`${id}-r${i}`} name={`income${i}Range`} type="range" min={0} max={SLIDER_MAX} step={1000} value={v} onChange={(e) => setValue(i, Number(e.target.value).toLocaleString('en-GB'))} />
                <span className="tx-range-ends" aria-hidden="true">
                  <span>£0</span>
                  <span>£100k+</span>
                </span>
              </label>
            </div>
          );
        })}
      </fieldset>

      <div className="ct-step ct-step-answer mtd-answer" id={`${id}-answer`} ref={answerRef}>
        <p className="ct-step-h">
          <span className="ct-step-n num" aria-hidden="true">
            3
          </span>
          Your answer
        </p>
        {result && b ? (
          <div className="tx-result mtd-card mtd-big" data-tone={result.tone}>
            {/* The words under the card say the same, so screen readers skip the big date and read the bar. */}
            <div className="tx-top" aria-hidden="true">
              <span className="tx-top-label">{b.label}</span>
              <span key={b.headline} className="tx-headline num">
                {b.headline}
              </span>
              {days !== null ? (
                <span className="tx-month mtd-count">
                  {days > 0 ? (
                    <>
                      <b className="num">{days.toLocaleString('en-GB')}</b> {days === 1 ? 'day' : 'days'} to go
                    </>
                  ) : days === 0 ? (
                    'Starts today'
                  ) : (
                    'You should already be keeping digital records'
                  )}
                </span>
              ) : result.stage < 0 ? (
                <span className="tx-month">Check again each year</span>
              ) : null}
            </div>
            <LimitBar incomes={incomes} result={result} />
          </div>
        ) : (
          <ExamplePreview pick={pick} />
        )}
        <div className="ct-result" aria-live="polite" data-tone={result?.tone ?? 'empty'} key={result ? `${result.tone}${result.stage}` : 'empty'}>
          {result ? (
            <>
              <p className="ct-result-title">{result.title}</p>
              <p>{result.body}</p>
            </>
          ) : (
            <p>Enter your income for at least one year to see your answer.</p>
          )}
        </div>
        {!result ? (
          <div className="tx-examples mtd-examples" onMouseLeave={() => setPick(null)}>
            {EXAMPLES.map((x, i) => (
              <button
                key={x.name}
                type="button"
                className="tx-example"
                data-name={x.name}
                onMouseEnter={() => setPick(i)}
                onFocus={() => setPick(i)}
                onBlur={() => setPick(null)}
                onClick={() => {
                  setKind(x.kind);
                  setValues([...x.values]);
                  setPick(null);
                }}
              >
                <b>{x.name}</b>
                <span>{x.sub}</span>
              </button>
            ))}
          </div>
        ) : null}
        <ol className="ct-mtl" data-at={at} style={{ '--at': at < 0 ? 0 : at / (STAGES.length - 1) } as React.CSSProperties} aria-label="Start dates">
          {STAGES.map((st, i) => (
            <li key={st.year} data-year={st.year} data-state={states[i]}>
              <span className="ct-mtl-dot" aria-hidden="true" />
              <span className="ct-mtl-date">{st.starts}</span>
              <span className="ct-mtl-rule">
                Over {gbp(st.threshold)} in {st.year}
              </span>
              <span className="ct-mtl-state">
                {states[i] === 'start' ? 'You start here' : states[i] === 'over' ? 'Over the limit' : states[i] === 'under' ? 'Under the limit' : 'Not entered'}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="tx-pin mtd-pin" hidden={!result || answerOnScreen}>
        <span>{b ? (result && result.stage < 0 ? 'Not yet, on these figures' : b.headline) : ''}</span>
        <a href={`#${id}-answer`}>
          See answer <span aria-hidden="true">↓</span>
        </a>
      </div>
    </form>
  );
}

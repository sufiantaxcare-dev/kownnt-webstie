'use client';

// New-design copy of components/mtd-checker.tsx (14 Dec 2026): same rules and logic, ct-* classes.

import { useId, useState } from 'react';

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

export function MtdChecker(): React.JSX.Element {
  const id = useId();
  const [kind, setKind] = useState<Kind>('self');
  const [values, setValues] = useState(['', '', '']);
  const incomes = values.map(parse);
  const result = work(incomes);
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
        {STAGES.map((st, i) => (
          <label key={st.year} className="ct-money">
            <span>{st.year} tax year</span>
            <span className="ct-money-input">
              <span aria-hidden>£</span>
              <input
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={values[i]}
                aria-invalid={values[i] !== '' && incomes[i] === null ? true : undefined}
                onChange={(e) => setValues((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
              />
            </span>
          </label>
        ))}
      </fieldset>

      <div className="ct-step ct-step-answer">
        <p className="ct-step-h">
          <span className="ct-step-n num" aria-hidden="true">
            3
          </span>
          Your answer
        </p>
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
    </form>
  );
}

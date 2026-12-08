'use client';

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
  | { tone: 'now' | 'soon' | 'later'; title: string; body: string }
  | { tone: 'clear'; title: string; body: string };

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

  return (
    <form className="k-tool" onSubmit={(e) => e.preventDefault()} aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="k-tool-title">
        Check your start date
      </h2>

      <fieldset className="k-tool-field">
        <legend>How do you earn your income?</legend>
        <div className="k-seg">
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

      <fieldset className="k-tool-field">
        <legend>
          Your {label}, before expenses
          <span className="k-tool-hint">Leave a year blank if you don’t know it yet. Don’t include wages, pensions, interest or dividends.</span>
        </legend>
        {STAGES.map((s, i) => (
          <label key={s.year} className="k-money">
            <span>{s.year} tax year</span>
            <span className="k-money-input">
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

      <div className="k-tool-result" aria-live="polite" data-tone={result?.tone ?? 'empty'}>
        {result ? (
          <>
            <p className="k-tool-result-title">{result.title}</p>
            <p>{result.body}</p>
          </>
        ) : (
          <p>Enter your income for at least one year to see your answer.</p>
        )}
      </div>
    </form>
  );
}

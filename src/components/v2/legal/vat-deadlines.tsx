'use client';

import { useEffect, useMemo, useState } from 'react';

/*
 * New-design copy of components/vat-deadlines.tsx (same rules and behaviour, new classes).
 * A small free tool: when are my VAT returns due? For standard quarterly or
 * monthly Making Tax Digital returns, the return and payment are due one
 * calendar month and seven days after the period ends - which always lands
 * on the 7th of the second month after the period's last month.
 * (Annual accounting and payments-on-account schemes work differently.)
 */

export type Pattern = { id: string; label: string; months: number[] };

// Months are 0-based period-end months.
export const PATTERNS: Pattern[] = [
  { id: 'mar', label: 'Mar, Jun, Sep, Dec', months: [2, 5, 8, 11] },
  { id: 'apr', label: 'Apr, Jul, Oct, Jan', months: [3, 6, 9, 0] },
  { id: 'may', label: 'May, Aug, Nov, Feb', months: [4, 7, 10, 1] },
  { id: 'monthly', label: 'Monthly', months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
];

type Due = { periodEnd: Date; due: Date };

export function upcoming(pattern: Pattern, today: Date, count: number): Due[] {
  const out: Due[] = [];
  // Walk period ends from three months back until enough deadlines are on or after today.
  for (let k = -3; out.length < count && k < 30; k++) {
    const y = today.getFullYear();
    const m = today.getMonth() + k;
    const end = new Date(y, m + 1, 0); // last day of month m
    if (!pattern.months.includes(end.getMonth())) continue;
    const due = new Date(end.getFullYear(), end.getMonth() + 2, 7);
    if (due >= startOfDay(today)) out.push({ periodEnd: end, due });
  }
  return out;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** The next 12 months from this one: where each VAT period ends, when each return is due, and which is next. */
function year(pattern: Pattern, today: Date, next: Due | undefined): Array<{ key: string; label: string; end: boolean; due: boolean; isNext: boolean; now: boolean }> {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
    const m = d.getMonth();
    out.push({
      key: `${d.getFullYear()}-${m}`,
      label: d.toLocaleDateString('en-GB', { month: 'short' }),
      end: pattern.months.includes(m),
      // A return is due on the 7th, two months after its period's last month.
      due: pattern.months.includes((m + 10) % 12),
      isNext: Boolean(next && next.due.getFullYear() === d.getFullYear() && next.due.getMonth() === m),
      now: i === 0,
    });
  }
  return out;
}

export const fmt = (d: Date, withYear = true): string =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}) });

export function VatDeadlines(): React.JSX.Element {
  const [pattern, setPattern] = useState(PATTERNS[0]!);
  // Rendered on the client only, so the dates are always today's.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const list = useMemo(() => (today ? upcoming(pattern, today, 4) : []), [pattern, today]);
  const next = list[0];
  const days = next && today ? Math.round((next.due.getTime() - startOfDay(today).getTime()) / 86_400_000) : null;

  return (
    <div className="rs-vat">
      <fieldset className="rs-vat-pick">
        <legend>When do your VAT periods end?</legend>
        <div className="rs-vat-options">
          {PATTERNS.map((p) => (
            <label key={p.id} className="rs-vat-option">
              <input
                type="radio"
                name="vat-pattern"
                value={p.id}
                checked={pattern.id === p.id}
                onChange={() => setPattern(p)}
              />
              <span>{p.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="rs-vat-result" aria-live="polite">
        {next && days !== null ? (
          <div key={pattern.id + next.due.toISOString()} className="rs-vat-next">
            <p className="rs-vat-label">Your next return and payment are due</p>
            <p className="rs-vat-date">{fmt(next.due)}</p>
            <p className="rs-vat-days">
              <span className="rs-vat-count num">{days}</span> {days === 1 ? 'day' : 'days'} to go, for the period ending{' '}
              {fmt(next.periodEnd, false)}
            </p>
            <div className="rs-year-wrap">
              <ol className="rs-year" key={pattern.id} aria-label="The next 12 months">
                {year(pattern, today!, next).map((m, i) => (
                  <li
                    key={m.key}
                    className={[m.end ? 'is-end' : '', m.due ? 'is-due' : '', m.isNext ? 'is-next' : '', m.now ? 'is-now' : ''].filter(Boolean).join(' ') || undefined}
                    style={{ '--i': i } as React.CSSProperties}
                  >
                    <span className="rs-year-m">{m.label}</span>
                    <span className="rs-year-dot" aria-hidden="true" />
                    <span className="sr">{[m.end ? 'a VAT period ends' : '', m.due ? 'a return is due on the 7th' : '', m.isNext ? '(your next deadline)' : ''].filter(Boolean).join(', ') || 'nothing due'}</span>
                  </li>
                ))}
              </ol>
              <p className="rs-year-key" aria-hidden="true">
                <span className="rs-key-end">Period ends</span>
                <span className="rs-key-due">Return and payment due</span>
              </p>
            </div>
            <ol className="rs-vat-list">
              {list.slice(1).map((d, i) => (
                <li key={d.due.toISOString()} style={{ '--i': i } as React.CSSProperties}>
                  <span>Period ending {fmt(d.periodEnd, false)}</span>
                  <span>{fmt(d.due)}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <p className="rs-vat-label">Choose when your VAT periods end to see your deadlines.</p>
        )}
      </div>
    </div>
  );
}

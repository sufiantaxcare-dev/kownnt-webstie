'use client';

/*
 * Product page: approve-a-line demo (docs/PAGES_DESIGN_PLAN.md). The same three sample bank lines the
 * page always showed; the visitor approves the suggestions and removes the possible duplicate.
 * Nothing is saved or sent, and the panel says so.
 */
import { useState } from 'react';

type Row = { who: string; cat: string; amt: string; dup?: boolean };
type State = 'todo' | 'approved' | 'removed';

const ROWS: Row[] = [
  { who: 'Brightline Stationers', cat: 'Office supplies', amt: '£48.99' },
  { who: 'Cloudhost Ltd', cat: 'Software', amt: '£129.00' },
  { who: 'Cloudhost Ltd', cat: 'Possible duplicate', amt: '£129.00', dup: true },
];

export function ApproveDemo(): React.JSX.Element {
  const [st, setSt] = useState<State[]>(() => ROWS.map(() => 'todo'));
  const left = st.filter((s) => s === 'todo').length;
  const set = (k: number, s: State): void => setSt((p) => p.map((v, i) => (i === k ? s : v)));
  const said = left === 0 ? 'All checked. Your books are up to date.' : `${left} to check`;

  return (
    <div className="pr-panel pr-demo" id="prApprove">
      <div className="pr-panel-top">
        <span className="pr-dot" />
        <b>Bank transactions</b>
        <span className="pr-panel-tag">Demo: nothing is saved</span>
      </div>
      <div className="pr-prog" aria-hidden="true">
        <i style={{ '--v': `${((ROWS.length - left) / ROWS.length) * 100}%` } as React.CSSProperties} />
      </div>
      <ul className="pr-rows">
        {ROWS.map((r, k) => {
          const s = st[k] ?? 'todo';
          return (
            <li key={k} data-k={k} data-state={s} data-focus={r.dup ? 'true' : undefined}>
              <span className="pr-who">{r.who}</span>
              <span className={`pr-chip ${r.dup ? 'pr-chip-warn' : 'pr-chip-ok'}`}>{s === 'approved' ? 'Approved' : s === 'removed' ? 'Removed' : r.cat}</span>
              <span className="pr-amt num">{r.amt}</span>
              <span className="pr-act">
                {s !== 'todo' ? (
                  <span className="pr-done" aria-hidden="true">
                    ✓
                  </span>
                ) : r.dup ? (
                  <>
                    <button type="button" data-act="remove" onClick={() => set(k, 'removed')}>
                      Remove duplicate
                    </button>
                    <button type="button" data-act="approve" className="pr-quiet" onClick={() => set(k, 'approved')}>
                      Keep
                    </button>
                  </>
                ) : (
                  <button type="button" data-act="approve" onClick={() => set(k, 'approved')} aria-label={`Approve ${r.who}, ${r.amt}, as ${r.cat}`}>
                    Approve
                  </button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="pr-foot">
        <p className="pr-left" aria-live="polite">
          {said}
        </p>
        <button type="button" className="pr-reset" data-act="reset" onClick={() => setSt(ROWS.map(() => 'todo'))}>
          Start again
        </button>
      </div>
    </div>
  );
}

'use client';

/*
 * "Approve a line" demo for the AI bookkeeping page (docs/PAGES_DESIGN_PLAN.md): when it comes into
 * view the sample bank lines sort themselves, one after another. You approve each one into the books;
 * the unclear line waits for you to choose. Sample data, nothing is saved: the card says so.
 */
import { useEffect, useRef, useState } from 'react';

type State = 'sorting' | 'ready' | 'needs' | 'posted';
type Line = { who: string; amount: string; category: string | null; options?: string[] };

const LINES: Line[] = [
  { who: 'Screwfix', amount: '£84.20', category: 'Materials' },
  { who: 'Adobe', amount: '£19.97', category: 'Software' },
  { who: 'Transfer to J Smith', amount: '£500.00', category: null, options: ['Subcontractor', 'Drawings'] },
];

export function ApproveDemo(): React.JSX.Element {
  const root = useRef<HTMLDivElement>(null);
  const [states, setStates] = useState<State[]>(() => LINES.map(() => 'sorting'));
  const [chosen, setChosen] = useState<Array<string | null>>(() => LINES.map((l) => l.category));
  const timers = useRef<number[]>([]);

  const sort = (): void => {
    timers.current.forEach((t) => window.clearTimeout(t));
    const quick = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    LINES.forEach((l, i) => {
      const t = window.setTimeout(
        () => setStates((s) => s.map((v, j) => (j === i && v === 'sorting' ? (l.category ? 'ready' : 'needs') : v))),
        quick ? 0 : 500 + i * 650,
      );
      timers.current.push(t);
    });
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      sort();
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          sort();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const posted = states.filter((s) => s === 'posted').length;
  const approve = (i: number): void => setStates((s) => s.map((v, j) => (j === i ? 'posted' : v)));
  const approveAll = (): void => setStates((s) => s.map((v) => (v === 'ready' ? 'posted' : v)));
  const restart = (): void => {
    setStates(LINES.map(() => 'sorting'));
    setChosen(LINES.map((l) => l.category));
    sort();
  };

  return (
    <div className="tp-demo" id="tpApprove" ref={root}>
      <div className="tp-demo-top">
        <span className="tp-demo-tag">Demo</span>
        <span className="tp-demo-sub">Sample business · nothing is saved</span>
      </div>
      <ul className="tp-demo-rows">
        {LINES.map((l, i) => {
          const st = states[i] ?? 'sorting';
          return (
            <li key={l.who} data-state={st}>
              <span className="tp-who">{l.who}</span>
              <span className="tp-amt num">{l.amount}</span>
              <span className="tp-demo-cat">
                {st === 'sorting' ? (
                  <span className="tp-chip tp-chip-wait">
                    <i aria-hidden="true" />
                    Sorting…
                  </span>
                ) : st === 'needs' ? (
                  <label className="tp-pick">
                    <span className="tp-chip tp-chip-warn">Needs you</span>
                    <select
                      aria-label={`Category for ${l.who}`}
                      value={chosen[i] ?? ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        setChosen((c) => c.map((x, j) => (j === i ? v : x)));
                        if (v) setStates((s) => s.map((x, j) => (j === i ? 'ready' : x)));
                      }}
                    >
                      <option value="">Choose…</option>
                      {l.options?.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <span className={`tp-chip ${st === 'posted' ? 'tp-chip-done' : 'tp-chip-ok'}`}>{chosen[i]}</span>
                )}
              </span>
              <span className="tp-demo-act">
                {st === 'ready' ? (
                  <button type="button" className="tp-approve" onClick={() => approve(i)}>
                    Approve<span className="sr"> {l.who}</span>
                  </button>
                ) : st === 'posted' ? (
                  <span className="tp-in">In the books</span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="tp-demo-foot">
        <p className="tp-posted" aria-live="polite">
          In the books: <b className="num">{posted} of {LINES.length}</b>
        </p>
        {posted === LINES.length ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={restart}>
            Start again
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={approveAll} disabled={!states.includes('ready')}>
            Approve all sorted
          </button>
        )}
      </div>
    </div>
  );
}

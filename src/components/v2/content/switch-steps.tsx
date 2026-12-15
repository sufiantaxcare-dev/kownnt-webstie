'use client';

/*
 * Switch page interactions (docs/PAGES_DESIGN_PLAN.md, Switch):
 *  - SwitchSteps: the five steps, with a line that draws as you scroll and steps that light as it reaches them.
 *  - MoveChecklist: tick off the moving jobs; "x of y done" and a bar. Kept in this browser only (localStorage).
 * Every step and job comes from the page's own text.
 */
import { useEffect, useRef, useState } from 'react';

type Step = { when: string; title: string; body: string };

export function SwitchSteps({ steps }: { steps: Step[] }): React.JSX.Element {
  const ref = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const ol = ref.current;
    if (!ol) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ol.style.setProperty('--tp', '1');
      setReached(steps.length - 1);
      return;
    }
    let raf = 0;
    const update = (): void => {
      raf = 0;
      const r = ol.getBoundingClientRect();
      const line = window.innerHeight * 0.62; // the "reading point" on screen
      const p = Math.min(1, Math.max(0, (line - r.top) / r.height));
      ol.style.setProperty('--tp', p.toFixed(4));
      const items = Array.from(ol.children) as HTMLElement[];
      let last = -1;
      items.forEach((li, i) => {
        if (li.getBoundingClientRect().top + 22 <= line) last = i;
      });
      setReached(last);
    };
    const queue = (): void => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [steps.length]);

  return (
    <ol className="ct-timeline" ref={ref}>
      {steps.map((t, i) => (
        <li key={t.title} data-rv="" data-on={i <= reached ? '' : undefined} style={{ '--d': `${Math.min(i, 8) * 0.08}s` } as React.CSSProperties}>
          <span className="ct-timeline-n num" aria-hidden="true">
            {i + 1}
          </span>
          <div className="ct-timeline-card">
            <p className="ct-timeline-when">{t.when}</p>
            <h3 className="h2">{t.title}</h3>
            <p>{t.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export type ChecklistGroup = { title: string; items: string[] };

const KEY = 'kownt-switch-checklist';

export function MoveChecklist({ groups }: { groups: ChecklistGroup[] }): React.JSX.Element {
  const all = groups.flatMap((g) => g.items);
  const [done, setDone] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as unknown;
      if (Array.isArray(saved)) setDone(saved.filter((x): x is string => typeof x === 'string' && all.includes(x)));
    } catch {
      /* nothing saved, or storage blocked: start empty */
    }
    setLoaded(true);
    // `all` is fixed for the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = (next: string[]): void => {
    setDone(next);
    try {
      if (next.length) window.localStorage.setItem(KEY, JSON.stringify(next));
      else window.localStorage.removeItem(KEY);
    } catch {
      /* storage blocked: the ticks still work until the page closes */
    }
  };
  const toggle = (item: string): void => save(done.includes(item) ? done.filter((d) => d !== item) : [...done, item]);
  const pct = all.length ? (done.length / all.length) * 100 : 0;

  return (
    <div className="ct-check" data-loaded={loaded ? 'true' : 'false'}>
      <div className="ct-check-top">
        <p className="ct-check-count num" aria-live="polite">
          {done.length} of {all.length} done{done.length === all.length ? ' - you’ve moved!' : ''}
        </p>
        <button type="button" className="ct-check-reset" onClick={() => save([])} disabled={done.length === 0}>
          Start again
        </button>
      </div>
      <div className="ct-check-bar" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="ct-check-groups">
        {groups.map((g) => {
          const n = g.items.filter((i) => done.includes(i)).length;
          return (
            <fieldset key={g.title} className="ct-check-group" data-complete={n === g.items.length ? 'true' : 'false'}>
              <legend>
                {g.title}
                <span className="num">
                  {n}/{g.items.length}
                </span>
              </legend>
              {g.items.map((item) => (
                <label key={item} className="ct-check-item">
                  <input type="checkbox" checked={done.includes(item)} onChange={() => toggle(item)} />
                  <span className="ct-check-box" aria-hidden="true">
                    <svg viewBox="0 0 16 16">
                      <path d="M3.5 8.5 L6.5 11.5 L12.5 4.5" />
                    </svg>
                  </span>
                  <span className="ct-check-text">{item}</span>
                </label>
              ))}
            </fieldset>
          );
        })}
      </div>
      <p className="ct-check-note">Your ticks are saved in this browser on this device only. Nothing is sent to us.</p>
    </div>
  );
}

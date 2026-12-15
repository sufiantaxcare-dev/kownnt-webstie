'use client';

/*
 * ScrollStory behaviour (docs/PAGES_REDESIGN_PLAN_V2.md §4): the home product tour as a reusable block.
 * Desktop: the screen stays pinned while the page scrolls; the scroll position picks the step, each
 * step's track fills, and screens slide with the direction of travel. Clicking a step (or Enter/Space)
 * scrolls to it; arrow keys move between steps. No element ids, so two stories can share a page.
 * Phones and reduced motion get the stacked list instead (pure CSS), so nothing here runs for them.
 */
import { useEffect, useRef, useState } from 'react';

export type StoryShot = { src: string; alt: string; width: number; height: number; srcSet?: string; sizes?: string; panel?: boolean };
export type StoryStep = { title: string; body: React.ReactNode; shot: StoryShot; layer?: React.ReactNode };
export type StoryFrame = 'laptop' | 'phone' | 'window';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

function Screens({ steps, on, frame }: { steps: ReadonlyArray<StoryStep>; on: number; frame: StoryFrame }): React.JSX.Element {
  return (
    <>
      <div className="bk-screens">
        {steps.map((s, i) => (
          <img
            key={s.shot.src + i}
            className={s.shot.panel && frame !== 'phone' ? 'panel' : undefined}
            src={s.shot.src}
            srcSet={s.shot.srcSet}
            sizes={s.shot.sizes}
            alt={s.shot.alt}
            width={s.shot.width}
            height={s.shot.height}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            data-on={String(i === on)}
            data-pos={i < on ? 'prev' : i > on ? 'next' : 'on'}
          />
        ))}
      </div>
      {steps.map((s, i) =>
        s.layer ? (
          <div key={`l${i}`} className="bk-layer" data-on={String(i === on)} aria-hidden={i !== on}>
            {s.layer}
          </div>
        ) : null,
      )}
    </>
  );
}

function Frame({ frame, children }: { frame: StoryFrame; children: React.ReactNode }): React.JSX.Element {
  if (frame === 'laptop')
    return (
      <div className="laptop bk-laptop">
        <div className="lid">
          <div className="lscr bk-scr">{children}</div>
        </div>
        <div className="lbase" />
      </div>
    );
  if (frame === 'phone')
    return (
      <div className="iphone bk-phone">
        <div className="scr">
          <div className="sb" aria-hidden="true">
            <span>9:41</span>
            <span className="bat">
              <i />
            </span>
          </div>
          <div className="stack bk-scr">{children}</div>
        </div>
      </div>
    );
  return (
    <div className="bk-win">
      <div className="bk-win-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>app.kownt.ai</span>
      </div>
      <div className="bk-scr bk-win-scr">{children}</div>
    </div>
  );
}

export function StoryPin({ steps, frame, label }: { steps: ReadonlyArray<StoryStep>; frame: StoryFrame; label: string }): React.JSX.Element {
  const pin = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);
  const n = steps.length;

  useEffect(() => {
    const el = pin.current;
    if (!el) return;
    let raf = 0;
    const update = (): void => {
      raf = 0;
      if (el.offsetParent === null) return; // stacked layout (phones, reduced motion)
      const r = el.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      const p = run > 0 ? clamp(-r.top / run, 0, 1) : 0;
      setOn(clamp(Math.floor(p * n), 0, n - 1));
      list.current?.querySelectorAll<HTMLElement>('.bk-track i').forEach((t, k) => t.style.setProperty('--f', String(clamp(p * n - k, 0, 1))));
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
  }, [n]);

  const jump = (i: number): void => {
    const el = pin.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: top + run * ((i + 0.5) / n), behavior: reduce ? 'auto' : 'smooth' });
  };

  const onKey = (i: number) => (e: React.KeyboardEvent<HTMLButtonElement>): void => {
    const to = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to < 0 || to >= n || to === i) return;
    e.preventDefault();
    list.current?.querySelectorAll<HTMLButtonElement>('button')[to]?.focus();
    jump(to);
  };

  return (
    <div className="bk-pin" ref={pin} style={{ '--n': n } as React.CSSProperties}>
      <div className="bk-sticky">
        <div className="wrap bk-grid">
          <ol className="bk-steps" ref={list} aria-label={label}>
            {steps.map((s, i) => (
              <li key={s.title} data-on={String(i === on)}>
                <button type="button" aria-current={i === on ? 'step' : undefined} onClick={() => jump(i)} onKeyDown={onKey(i)}>
                  <span className="bk-track" aria-hidden="true">
                    <i />
                  </span>
                  <span className="bk-n num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="bk-st">{s.title}</span>
                  <span className="bk-sb">{s.body}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="bk-frame" data-frame={frame}>
            <Frame frame={frame}>
              <Screens steps={steps} on={on} frame={frame} />
            </Frame>
          </div>
        </div>
      </div>
    </div>
  );
}

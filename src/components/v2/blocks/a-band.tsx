'use client';
/*
 * The moving part of NavyBand: the steps and the phone. On a wide screen with motion allowed the band is a
 * tall pinned area and the phone swipes to the next screen as you scroll through it; anywhere else it is an
 * ordinary band where tapping a step switches the screen. The pinned height is set in blocks-a.css with the
 * same media query as WIDE below, so nothing jumps when the script starts.
 */
import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { picImg, type Pic } from './a-pic';

export type BandScreen = { shot: Pic; label: string; note?: string };

// Pinned wherever motion is allowed (phones too since 15 Dec 2026); with reduced motion the steps are tapped instead.
const WIDE = '(prefers-reduced-motion: no-preference)';

export function BandStage({ eyebrow, title, text, screens, cta }: { eyebrow?: string; title: string; text?: React.ReactNode; screens: ReadonlyArray<BandScreen>; cta?: React.ReactNode }): React.JSX.Element {
  const [on, setOn] = useState(0);
  const pin = useRef<HTMLDivElement>(null);
  const id = useId();
  const n = screens.length;

  useEffect(() => {
    const el = pin.current;
    if (!el) return;
    const mq = window.matchMedia(WIDE);
    let raf = 0;
    const read = (): void => {
      raf = 0;
      if (!mq.matches) return;
      const r = el.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      if (run <= 0) return;
      const p = Math.min(0.9999, Math.max(0, -r.top / run));
      el.style.setProperty('--bp', p.toFixed(4));
      setOn(Math.floor(p * n));
    };
    const ask = (): void => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    mq.addEventListener('change', ask);
    return () => {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      mq.removeEventListener('change', ask);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [n]);

  const pick = (k: number): void => {
    const el = pin.current;
    if (el && window.matchMedia(WIDE).matches) {
      // Pinned: scroll to the middle of that step's stretch; the scroll handler does the rest.
      const r = el.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      window.scrollTo({ top: window.scrollY + r.top + run * ((k + 0.5) / n), behavior: 'smooth' });
    }
    setOn(k);
  };

  return (
    <div className="bk-band-pin" ref={pin} style={{ '--n': n } as React.CSSProperties}>
      <div className="bk-band-sticky">
        <div className="wrap bk-band-grid">
          <div className="bk-band-copy">
            {eyebrow ? <p className="eyebrow bk-band-eyebrow">{eyebrow}</p> : null}
            <h2 className="bk-band-title" id={`${id}-t`}>
              {title}
            </h2>
            {text ? <div className="bk-band-text">{text}</div> : null}
            <ol className="bk-band-steps" aria-labelledby={`${id}-t`}>
              {screens.map((s, k) => (
                <li key={s.label} data-on={k === on ? 'true' : 'false'}>
                  <button type="button" aria-current={k === on ? 'step' : undefined} aria-controls={`${id}-p`} onClick={() => pick(k)}>
                    <span className="bk-band-num num">{String(k + 1).padStart(2, '0')}</span>
                    <span className="bk-band-label">
                      <b>{s.label}</b>
                      {s.note ? <small>{s.note}</small> : null}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            {cta ? <div className="bk-band-cta">{cta}</div> : null}
          </div>
          <div className="bk-band-stage">
            <span className="bk-band-ring" aria-hidden="true" />
            <div className="bk-band-phone" id={`${id}-p`} aria-live="polite" data-clip="">
              <div className="iphone">
                <div className="scr">
                  <div className="sb" aria-hidden="true">
                    <span>9:41</span>
                    <span className="bat">
                      <i />
                    </span>
                  </div>
                  <div className="stack">
                    {screens.map((s, k) => (
                      <Fragment key={s.label}>
                        {picImg(s.shot, '(max-width: 960px) 60vw, 300px', false, {
                        'data-on': k === on ? 'true' : 'false',
                        'aria-hidden': k === on ? undefined : true,
                        style: { '--o': k - on } as React.CSSProperties,
                      } as React.ImgHTMLAttributes<HTMLImageElement>)}
                      </Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

/*
 * Product page: "Ask your AI accountant" demo (docs/PAGES_DESIGN_PLAN.md). Same sample answers as the
 * home page (lib/home-logic.ts askAnswer), from the sample business in the screenshots. No question
 * leaves the page; the panel says it is a demo.
 */
import { useEffect, useRef, useState } from 'react';
import L from '@/lib/home-logic';

type Answer = { topic: string; text: string; rows: Array<[string, string]> };
const SUGG = ['How much VAT do I owe?', 'What did I spend on materials?', 'What is my profit so far?'];

export function AskDemo(): React.JSX.Element {
  const [q, setQ] = useState('');
  const [asked, setAsked] = useState<string | null>(null);
  const [ans, setAns] = useState<Answer | null>(null);
  const [thinking, setThinking] = useState(false);
  const timer = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Like the home page: the first time the panel is well in view, it answers the first suggestion by
  // itself, so the visitor sees what it does. Never if they have already clicked or typed.
  useEffect(() => {
    const el = box.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (!touched.current) ask(SUGG[0] ?? '');
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ask = (text: string): void => {
    const t = text.trim();
    if (!t) return;
    window.clearTimeout(timer.current);
    setAsked(t);
    setAns(null);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const a = (L as unknown as { askAnswer: (s: string) => Answer }).askAnswer(t);
    if (reduce) {
      setAns(a);
      return;
    }
    setThinking(true);
    timer.current = window.setTimeout(() => {
      setThinking(false);
      setAns(a);
    }, 750);
  };

  return (
    <div className="pr-ask" id="prAsk" ref={box} onPointerDown={() => (touched.current = true)} onKeyDown={() => (touched.current = true)}>
      <div className="pr-ask-top">
        <span className="pr-ask-ico" aria-hidden="true">
          <svg className="ico">
            <use href="#i-spark" />
          </svg>
        </span>
        <b>Ask kownt.ai</b>
        <span className="pr-panel-tag">Demo with a sample business</span>
      </div>
      <div className="pr-ask-body" aria-live="polite">
        {!asked ? <p className="pr-ask-empty">Ask about your own figures in plain English. Try one of these:</p> : null}
        {asked ? <p className="pr-q">{asked}</p> : null}
        {thinking ? (
          <p className="pr-dots" aria-label="Thinking">
            <i />
            <i />
            <i />
          </p>
        ) : null}
        {ans ? (
          <div className="pr-a">
            <p>
              {ans.text.split(' ').map((w, i) => (
                <span key={i} className="pr-w" style={{ '--i': i } as React.CSSProperties}>
                  {i ? ' ' : ''}
                  {w}
                </span>
              ))}
            </p>
            {ans.rows.length ? (
              <dl className="pr-a-rows num">
                {ans.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="pr-sugg">
        {SUGG.map((s) => (
          <button key={s} type="button" onClick={() => ask(s)}>
            {s}
          </button>
        ))}
      </div>
      <form
        className="pr-ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
          setQ('');
        }}
      >
        <label className="sr" htmlFor="prAskIn">
          Your question
        </label>
        <input id="prAskIn" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your books…" autoComplete="off" />
        <button type="submit" className="btn btn-primary btn-sm" aria-label="Ask">
          <svg className="ico" aria-hidden="true">
            <use href="#i-send" />
          </svg>
        </button>
      </form>
    </div>
  );
}

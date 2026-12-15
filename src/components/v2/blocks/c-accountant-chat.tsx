'use client';
/*
 * The moving part of AccountantChat (accountant-chat.tsx): steps 0 to 9, as on the home page.
 * 1 owner typing, 2 question, 3 seen + accountant here, 4 accountant typing, 5 answer, 6 category changes,
 * 7 audit line, 8 quick reply offered, 9 resolved. The server renders step 8, so without scripts the whole
 * conversation shows; with reduced motion it stays there.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export type ChatScript = {
  entry: { label: string; amount: string; sub: string };
  question: string;
  answer: string;
  thanks: string;
  from: string;
  to: string;
  owner: string;
  times: { changed: string; resolved: string };
};

const STEPS: ReadonlyArray<[number, number]> = [[1, 300], [2, 1300], [3, 2000], [4, 2600], [5, 3900], [6, 4400], [7, 4900], [8, 5600]];

export function CAccountantChat({ script }: { script: ChatScript }): React.JSX.Element {
  const [st, setSt] = useState(8);
  const [role, setRole] = useState<'owner' | 'acct'>('owner');
  const [flash, setFlash] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const prev = useRef(8);
  const reduced = useRef(false);

  const clear = (): void => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const play = useCallback((): void => {
    clear();
    if (reduced.current) {
      setSt(8);
      return;
    }
    setSt(0);
    STEPS.forEach(([s, ms]) => timers.current.push(window.setTimeout(() => setSt(s), ms)));
  }, []);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = ref.current;
    if (reduced.current || !el) return;
    setSt(0);
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
  }, [play]);

  // A short flash on the category when the accountant changes it.
  useEffect(() => {
    const was = prev.current;
    prev.current = st;
    if (st >= 6 && was < 6 && !reduced.current) {
      setFlash(true);
      const t = window.setTimeout(() => setFlash(false), 700);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [st]);

  const on = (s: number, e?: number): string => (st >= s && (e === undefined || st <= e) ? ' in' : '');
  const done = st >= 6;
  const acctName = 'Your accountant';
  return (
    <div ref={ref} className={`share bk-share${st >= 6 && st < 9 ? ' changed' : ''}`} data-role={role} data-st={st}>
      <div className="sh-top">
        <div className="sh-tabs" role="group" aria-label="See this entry as">
          <button type="button" data-role="owner" aria-pressed={role === 'owner'} onClick={() => setRole('owner')}>
            You
          </button>
          <button type="button" data-role="acct" aria-pressed={role === 'acct'} onClick={() => setRole('acct')}>
            Your accountant
          </button>
        </div>
        <small className="who" aria-live="polite">
          {role === 'owner' ? `Signed in as ${script.owner}, the owner` : 'Signed in as your accountant'}
        </small>
        <div className={`pres${on(3)}`} data-s="3">
          <span className="av">
            {role === 'owner' ? 'A' : script.owner.charAt(0)}
            <i></i>
          </span>
          <span className="pt">{role === 'owner' ? 'Your accountant is here' : `${script.owner} is here`}</span>
        </div>
        <button type="button" className="sh-replay" aria-label="Play the conversation again" onClick={play}>
          <svg className="ico" aria-hidden="true">
            <use href="#i-history" />
          </svg>
        </button>
      </div>
      <div className="sh-line">
        <span className="ci red" aria-hidden="true">
          {script.entry.label.charAt(0)}
        </span>
        <span className="sb-t">
          <b>
            {script.entry.label}{' '}
            <span className={`res${on(9)}`} data-s="9">
              <svg className="ico" aria-hidden="true">
                <use href="#i-check" />
              </svg>
              Resolved
            </span>
          </b>
          {script.entry.sub ? <small>{script.entry.sub}</small> : null}
        </span>
        <span className="sh-r">
          <span className="amt num">{script.entry.amount}</span>
          <span className={`cat${done ? ' ok' : ''}${flash ? ' flash' : ''}`}>{done ? script.to : script.from}</span>
        </span>
      </div>
      <div className="msgs" aria-live="polite">
        <span className={`dots typing t-o${on(1, 1)}`} data-s="1" data-e="1" aria-label={`${script.owner} is typing`}>
          <i></i>
          <i></i>
          <i></i>
        </span>
        <div className={`msg o${on(2)}`} data-s="2">
          <b>{script.owner}</b>
          {script.question}
        </div>
        <small className={`seen${on(3)}`} data-s="3">
          Seen
        </small>
        <span className={`dots typing t-a${on(4, 4)}`} data-s="4" data-e="4" aria-label="Your accountant is typing">
          <i></i>
          <i></i>
          <i></i>
        </span>
        <div className={`msg a${on(5)}`} data-s="5">
          <b>{acctName}</b>
          {script.answer}
        </div>
        <div className={`msg o me${on(9)}`} data-s="9">
          <b>{script.owner}</b>
          {script.thanks}
        </div>
        <div className={`quick${on(8, 8)}`} data-s="8" data-e="8">
          <button type="button" onClick={() => st === 8 && setSt(9)}>
            {script.thanks}
          </button>
          <span>Reply as {script.owner}</span>
        </div>
      </div>
      <div className={`audit${on(7)}`} data-s="7">
        <svg className="ico" aria-hidden="true">
          <use href="#i-history" />
        </svg>
        <span>
          Changed to <b>{script.to}</b> by your accountant · <time>{script.times.changed}</time>
        </span>
      </div>
      <div className={`audit audit2${on(9)}`} data-s="9">
        <svg className="ico" aria-hidden="true">
          <use href="#i-check" />
        </svg>
        <span>
          Marked as resolved by {script.owner} · <time>{script.times.resolved}</time>
        </span>
      </div>
    </div>
  );
}

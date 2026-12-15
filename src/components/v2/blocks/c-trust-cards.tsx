'use client';
/*
 * The live demos inside TrustCards (trust-cards.tsx), as on the home page. Each card keeps its own state,
 * so the block can appear more than once on a page. Reduced motion: no scramble, tilt or typing; end states
 * show at once.
 */
import { useEffect, useRef, useState } from 'react';

export type TrustCard = 'encrypted' | 'bank' | 'twostep' | 'audit';

const useReduced = (): React.RefObject<boolean> => {
  const r = useRef(false);
  useEffect(() => {
    r.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);
  return r;
};

/** Runs `fn` once when `el` is at least `share` in view. */
function useOnceInView(ref: React.RefObject<HTMLElement | null>, share: number, fn: () => void | (() => void)): void {
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let undo: void | (() => void);
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          io.disconnect();
          undo = cb.current();
        }
      },
      { threshold: share },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (undo) undo();
    };
  }, [ref, share]);
}

const Icon = ({ id, className = 'ico' }: { id: string; className?: string }): React.JSX.Element => (
  <svg className={className} aria-hidden="true">
    <use href={`#${id}`} />
  </svg>
);

/* ---------- Encrypted: scramble a bank line into what is stored, and back ---------- */
const ENC = { plain: 'Supplier Bill Run −£120.00', cipher: 'x7Qm9vLp2Ke8RtZ0aW4sNc1Yb6' } as const;
const ENC_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789+/=';

function EncDemo(): React.JSX.Element {
  const [state, setState] = useState<'plain' | 'cipher'>('plain');
  const [val, setVal] = useState<string>(ENC.plain);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const raf = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  const set = (to: 'plain' | 'cipher'): void => {
    setState(to);
    cancelAnimationFrame(raf.current);
    const text = ENC[to];
    if (reduced.current) {
      setVal(text);
      return;
    }
    const t0 = performance.now();
    const n = text.length;
    const f = (now: number): void => {
      const t = (now - t0) / 550;
      let out = '';
      for (let i = 0; i < n; i++) out += t >= (i + 1) / n ? text[i] : ENC_CH[Math.floor(Math.random() * ENC_CH.length)];
      if (t < 1) {
        setVal(out);
        raf.current = requestAnimationFrame(f);
      } else setVal(text);
    };
    raf.current = requestAnimationFrame(f);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useOnceInView(ref, 0.6, () => {
    const t = window.setTimeout(() => {
      if (stateRef.current === 'plain') set('cipher');
    }, reduced.current ? 0 : 700);
    return () => window.clearTimeout(t);
  });

  return (
    <div className="fx fx-enc" data-state={state} ref={ref}>
      <div className="fx-row">
        <span className="fx-lab">{state === 'cipher' ? 'What is stored' : 'What you see'}</span>
        <Icon id="i-lock" className="ico si fx-lk" />
      </div>
      <code className="fx-val">{val}</code>
      <button type="button" className="fx-btn" onClick={() => set(state === 'cipher' ? 'plain' : 'cipher')}>
        {state === 'cipher' ? 'Show what you see' : 'Show what is stored'}
      </button>
    </div>
  );
}

/* ---------- Read-only bank: trying to move money is blocked ---------- */
function BankDemo(): React.JSX.Element {
  const [tried, setTried] = useState(false);
  const [shake, setShake] = useState(false);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const tryIt = (): void => {
    setTried(true);
    setShake(false);
    raf.current = requestAnimationFrame(() => (raf.current = requestAnimationFrame(() => setShake(true))));
  };
  return (
    <div className="fx fx-bank" data-tried={String(tried)}>
      <ul>
        <li className="ok">
          <span className="fx-i">
            <Icon id="i-check" className="ico si" />
          </span>
          See transactions
        </li>
        <li className="ok">
          <span className="fx-i">
            <Icon id="i-check" className="ico si" />
          </span>
          See balances
        </li>
        <li className={`no${shake ? ' shake' : ''}`}>
          <span className="fx-i">
            <svg className="ico si" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 7l10 10M17 7L7 17" />
            </svg>
          </span>
          Move money
          <button type="button" className="fx-try" onClick={tryIt}>
            {tried ? 'Try again' : 'Try it'}
          </button>
        </li>
      </ul>
      <p className="fx-msg" role="status">
        Blocked. kownt.ai only has read-only access.
      </p>
    </div>
  );
}

/* ---------- Two-step sign in: a 30-second code clock, and a code typed in on request ---------- */
function OtpDemo(): React.JSX.Element {
  const [left, setLeft] = useState(30);
  const [state, setState] = useState<'out' | 'typing' | 'in'>('out');
  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const reduced = useReduced();
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const tick = (): void => setLeft(30 - (Math.floor(Date.now() / 1000) % 30));
    tick();
    const t = window.setInterval(tick, 1000);
    return () => {
      window.clearInterval(t);
      timers.current.forEach((x) => window.clearTimeout(x));
    };
  }, []);
  const press = (): void => {
    timers.current.forEach((x) => window.clearTimeout(x));
    timers.current = [];
    if (state !== 'out') {
      setState('out');
      setCode(['', '', '', '', '', '']);
      return;
    }
    const digits = String(100000 + Math.floor(Math.random() * 900000)).split('');
    if (reduced.current) {
      setCode(digits);
      setState('in');
      return;
    }
    setState('typing');
    digits.forEach((d, k) =>
      timers.current.push(
        window.setTimeout(() => setCode((c) => c.map((x, j) => (j === k ? d : x))), 250 + k * 140),
      ),
    );
    timers.current.push(window.setTimeout(() => setState('in'), 250 + 6 * 140 + 250));
  };
  return (
    <div className="fx fx-otp" data-state={state}>
      <div className="otp" aria-hidden="true">
        {code.map((d, k) => (
          <i key={k} className={d ? 'f' : undefined}>
            {d}
          </i>
        ))}
      </div>
      <div className="fx-row">
        <span className="fx-ring" aria-hidden="true">
          <svg viewBox="0 0 36 36">
            <circle className="tr" cx="18" cy="18" r="15" />
            <circle className="rg" cx="18" cy="18" r="15" pathLength="100" style={{ strokeDashoffset: (100 - (left / 30) * 100).toFixed(1) }} />
          </svg>
        </span>
        <span>
          <b className="fx-left num">{left}s</b> until the code changes
        </span>
      </div>
      <button type="button" className="fx-btn" onClick={press}>
        {state === 'out' ? 'Send me a code' : 'Start again'}
      </button>
      <p className="fx-ok" role="status">
        Signed in
      </p>
    </div>
  );
}

/* ---------- Audit trail: a new entry arrives; editing an old one gets it flagged ---------- */
const AUDIT = [
  ['10:44', 'Marked resolved · Jordan'],
  ['10:42', 'Category changed · accountant'],
  ['09:15', 'Bank line added · bank feed'],
] as const;

function AuditDemo(): React.JSX.Element {
  const [fresh, setFresh] = useState(false);
  const [edit, setEdit] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  useOnceInView(ref, 0.6, () => {
    const t = window.setTimeout(() => setFresh(true), reduced.current ? 0 : 900);
    return () => window.clearTimeout(t);
  });
  return (
    <div className="fx fx-audit" data-edit={String(edit)} ref={ref}>
      <ul>
        {fresh ? (
          <li className="new">
            <time>11:02</time>
            <span>Invoice sent · Jordan</span>
          </li>
        ) : null}
        {AUDIT.map(([t, s], i) => {
          const flagged = edit && i === AUDIT.length - 1;
          return (
            <li key={t} className={flagged ? 'flag' : undefined}>
              <time>{t}</time>
              <span>{s}</span>
              {flagged ? <em className="fl">Flagged: changed after it was recorded</em> : null}
            </li>
          );
        })}
      </ul>
      <button type="button" className="fx-btn" onClick={() => setEdit(!edit)}>
        {edit ? 'Undo the edit' : 'Edit an old entry'}
      </button>
    </div>
  );
}

const CARDS: Record<TrustCard, { icon: string; title: string; body: string; demo: () => React.JSX.Element }> = {
  encrypted: { icon: 'i-lock', title: 'Encrypted', body: 'Your data is encrypted while it travels and while it is stored.', demo: EncDemo },
  bank: { icon: 'i-bank', title: 'Read-only bank access', body: 'Bank feeds use Open Banking. kownt.ai can read lines but never move money.', demo: BankDemo },
  twostep: { icon: 'i-key', title: 'Two-step sign in', body: 'Add a code from your phone so only you can get in.', demo: OtpDemo },
  audit: { icon: 'i-history', title: 'Every change recorded', body: 'A full audit trail shows who changed what and when, and flags any edit.', demo: AuditDemo },
};

export function CTrustCards({ cards }: { cards: ReadonlyArray<TrustCard> }): React.JSX.Element {
  const reduced = useReduced();
  const tilt = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (reduced.current) return;
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--ty', ((x - 0.5) * 8).toFixed(2));
    c.style.setProperty('--tx', ((0.5 - y) * 8).toFixed(2));
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  const untilt = (e: React.PointerEvent<HTMLDivElement>): void => {
    const c = e.currentTarget;
    c.style.setProperty('--ty', '0');
    c.style.setProperty('--tx', '0');
    c.style.setProperty('--mx', '-400px');
    c.style.setProperty('--my', '-400px');
  };
  return (
    <div className={`facts bk-facts bk-n${cards.length}`}>
      {cards.map((k, i) => {
        const c = CARDS[k];
        const Demo = c.demo;
        return (
          <div key={k} className="fact" data-rv="" style={{ '--d': `${i * 0.08}s` } as React.CSSProperties} onPointerMove={tilt} onPointerLeave={untilt}>
            <Icon id={c.icon} />
            <h3>{c.title}</h3>
            <p>{c.body}</p>
            <Demo />
          </div>
        );
      })}
    </div>
  );
}

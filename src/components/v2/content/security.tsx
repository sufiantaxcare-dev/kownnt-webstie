'use client';

/*
 * The interactive pieces on the Security page (/security). Every fact matches the privacy policy, like the rest
 * of the page (tests/site/security-page.test.mjs).
 * - ShieldArt: hero picture of what protects your books.
 * - SpotTheFake: real-or-fake messages, built on "What we will never do".
 * - Habits: "Your part" as a checklist with a ring that fills.
 * Styles: app/(v2)/new-pages.css (sc-*).
 */

import { useState } from 'react';

const RINGS = [
  { icon: 'lock', label: 'Encrypted', note: 'in transit and at rest' },
  { icon: 'pin', label: 'Held in London', note: 'records and receipts' },
  { icon: 'bank', label: 'Read-only bank', note: 'can never pay out' },
  { icon: 'key', label: 'Two-step sign-in', note: 'a code as well as a password' },
  { icon: 'log', label: 'Audit trail', note: 'every change recorded' },
] as const;

function Glyph({ name }: { name: (typeof RINGS)[number]['icon'] }): React.JSX.Element {
  const d = {
    lock: 'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z',
    pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    bank: 'M3.5 9.5 12 4l8.5 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3.5 20h17',
    key: 'M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5l6 6M18 13l-2 2M20.5 15.5l-1.5 1.5',
    log: 'M7 4h10v16H7zM9.5 8h5M9.5 12h5M9.5 16h3',
  }[name];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** "Your books" in the middle, the five protections around it. */
export function ShieldArt(): React.JSX.Element {
  return (
    <div
      className="sc-shield"
      role="img"
      aria-label="What protects your books: data encrypted in transit and at rest, held in London, a read-only bank connection, two-step sign-in, and an audit trail of every change."
    >
      <span className="sc-shield-ring sc-shield-ring-1" aria-hidden="true" />
      <span className="sc-shield-ring sc-shield-ring-2" aria-hidden="true" />
      <span className="sc-shield-core" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 3l7.5 3v5.6c0 4.6-3.2 8.3-7.5 9.4-4.3-1.1-7.5-4.8-7.5-9.4V6z" />
          <path d="M9 12l2.2 2.2L15.5 10" />
        </svg>
        <b>Your books</b>
      </span>
      {RINGS.map((r, i) => (
        <span key={r.label} className="sc-shield-chip" data-i={i} aria-hidden="true">
          <i>
            <Glyph name={r.icon} />
          </i>
          <span>
            <b>{r.label}</b>
            <small>{r.note}</small>
          </span>
        </span>
      ))}
    </div>
  );
}

type Msg = { from: string; channel: string; text: string; answer: 'real' | 'fake'; why: string };

const MESSAGES: Msg[] = [
  {
    from: 'kownt.ai Support',
    channel: 'Email',
    text: 'Your account is locked. Reply with the 6-digit sign-in code we just sent you to unlock it.',
    answer: 'fake',
    why: 'We never ask for your password or a sign-in code, by email, phone or chat. A sign-in code is only ever typed into kownt.ai itself.',
  },
  {
    from: 'Your bank’s own app',
    channel: 'In your bank app',
    text: 'kownt.ai’s permission to see your account is due to end. Do you want to renew it?',
    answer: 'real',
    why: 'Bank permission lasts up to 90 days, then your bank asks you to renew it. You give it at your bank, never by handing anyone your bank login.',
  },
  {
    from: 'Unknown number',
    channel: 'Phone call',
    text: '“This is kownt.ai. We’ve spotted fraud on your books. Move your money to a safe account and we’ll protect it.”',
    answer: 'fake',
    why: 'kownt.ai can never move money, and will never ask you to. The bank connection is read-only. Hang up and call your bank on the number on your card.',
  },
  {
    from: 'kownt.ai',
    channel: 'Text message',
    text: 'To fix your bank feed, reply with your online banking password.',
    answer: 'fake',
    why: 'You only ever sign in at your own bank. kownt.ai never sees your bank password and never asks for it.',
  },
];

/** Real or fake? Tap a guess on each message and see why. */
export function SpotTheFake(): React.JSX.Element {
  const [guess, setGuess] = useState<Record<number, 'real' | 'fake'>>({});
  const done = Object.keys(guess).length;
  const right = MESSAGES.filter((m, i) => guess[i] === m.answer).length;
  return (
    <div className="sc-spot">
      <ol className="sc-msgs">
        {MESSAGES.map((m, i) => {
          const g = guess[i];
          const ok = g === m.answer;
          return (
            <li key={m.text} className="sc-msg" data-answer={m.answer} data-result={g ? (ok ? 'right' : 'wrong') : undefined}>
              <p className="sc-msg-meta">
                <span className="sc-msg-from">{m.from}</span>
                <span className="sc-msg-ch">{m.channel}</span>
              </p>
              <p className="sc-msg-text">{m.text}</p>
              {!g ? (
                <p className="sc-msg-ask">
                  <span>Real or fake?</span>
                  <button type="button" data-guess="real" onClick={() => setGuess((s) => ({ ...s, [i]: 'real' }))}>
                    Real
                  </button>
                  <button type="button" data-guess="fake" onClick={() => setGuess((s) => ({ ...s, [i]: 'fake' }))}>
                    Fake
                  </button>
                </p>
              ) : (
                <div className="sc-msg-why">
                  <b>
                    {ok ? 'You’re right' : 'Not quite'}: it’s {m.answer === 'fake' ? 'a fake' : 'real'}.
                  </b>{' '}
                  {m.why}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="sc-spot-score" role="status" aria-atomic="true">
        {done === 0
          ? `${MESSAGES.length} messages. Tap Real or Fake on each.`
          : done < MESSAGES.length
            ? `${right} of ${done} right so far.`
            : `You got ${right} of ${MESSAGES.length} right.${right === MESSAGES.length ? ' Nobody’s fooling you.' : ' Remember: we never ask for codes or passwords, and never move money.'}`}
      </p>
      {done > 0 ? (
        <button type="button" className="sc-spot-again" onClick={() => setGuess({})}>
          Start again
        </button>
      ) : null}
    </div>
  );
}

/** "Your part" as a checklist. Nothing is saved: it's for the reader, on this page. */
export function Habits({ items }: { items: ReadonlyArray<{ title: string; body: string }> }): React.JSX.Element {
  const [ticked, setTicked] = useState<boolean[]>(() => items.map(() => false));
  const n = ticked.filter(Boolean).length;
  const all = n === items.length;
  return (
    <div className="sc-habits">
      <div className="sc-habits-meter" data-all={all ? 'true' : undefined}>
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="16" pathLength={100} className="sc-habits-bg" />
          <circle cx="20" cy="20" r="16" pathLength={100} className="sc-habits-fg" strokeDasharray={`${(n / items.length) * 100} 100`} />
        </svg>
        <p role="status" aria-atomic="true">
          <b>
            {n} of {items.length}
          </b>{' '}
          {all ? 'All done. Nice work: your account is well looked after.' : 'done. Tick what you already do.'}
        </p>
      </div>
      <ul>
        {items.map((y, i) => (
          <li key={y.title} data-on={ticked[i] ? 'true' : undefined}>
            <label>
              <input type="checkbox" checked={ticked[i]} onChange={(e) => setTicked((t) => t.map((v, j) => (j === i ? e.target.checked : v)))} />
              <span className="sc-habit-box" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span>
                <b>{y.title}</b>
                <span>{y.body}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

'use client';

/*
 * ReceiptSnap behaviour: the home receipt demo (snap -> read -> match) as a reusable block.
 * Plays once when it is well in view; the step buttons jump to a step (and stop the auto-play);
 * the replay button plays it again. Reduced motion shows the matched end state straight away.
 * No element ids, so it can appear more than once on a page.
 */
import { useEffect, useRef, useState } from 'react';

export type SnapReceipt = { supplier: string; date: string; total: string; vat?: string; category?: string };
export type SnapBank = { label: string; detail?: string; amount: string };

export function SnapDemo({
  receipt,
  bank,
  image,
  imageAlt,
  label,
}: {
  receipt: SnapReceipt;
  bank: SnapBank;
  image: string;
  imageAlt: string;
  label: string;
}): React.JSX.Element {
  const box = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [step, setStep] = useState(1);
  const [run, setRun] = useState(0); // bumps to restart the scan line animation

  const stop = (): void => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const play = (): void => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(3);
      return;
    }
    setStep(1);
    setRun((r) => r + 1);
    timers.current.push(window.setTimeout(() => setStep(2), 2400));
    timers.current.push(window.setTimeout(() => setStep(3), 5000));
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setStep(3);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        play();
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
    // play/stop only touch refs and setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fields: Array<[string, string, boolean]> = [
    ['Supplier', receipt.supplier, false],
    ['Date', receipt.date, false],
    ['Total', receipt.total, true],
    ...(receipt.vat ? ([['VAT', receipt.vat, true]] as Array<[string, string, boolean]>) : []),
    ...(receipt.category ? ([['Category', receipt.category, false]] as Array<[string, string, boolean]>) : []),
  ];

  return (
    <div className="bk-snap-stage" ref={box}>
      <span className="bk-tag">{label}</span>
      <div className="snap" data-step={String(step)}>
        <div className="iphone cam-phone">
          <div className="scr">
            <div className="sb" aria-hidden="true">
              <span>9:41</span>
              <span className="bat">
                <i />
              </span>
            </div>
            <div className="stack">
              <img src={image} alt={imageAlt} width={600} height={1266} loading="lazy" decoding="async" />
              <i className="scanline" key={run} aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className="snap-read" aria-label="What kownt.ai read from the receipt">
          <div className="sr-h">
            <span className="ci">
              <svg className="ico" aria-hidden="true">
                <use href="#i-spark" />
              </svg>
            </span>
            Read by kownt.ai
          </div>
          <dl>
            {fields.map(([k, v, n]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className={n ? 'num' : undefined}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="snap-bank">
          <span className="ci">
            <svg className="ico" aria-hidden="true">
              <use href="#i-bank" />
            </svg>
          </span>
          <span className="sb-t">
            <b>{bank.label}</b>
            {bank.detail ? <small>{bank.detail}</small> : null}
          </span>
          <span className="amt num">{bank.amount}</span>
          <span className="matched">
            <svg className="ico" aria-hidden="true">
              <use href="#i-check" />
            </svg>
            Matched
          </span>
        </div>
        <div className="snap-steps" role="group" aria-label="Receipt demo steps">
          {(['Snap', 'Read', 'Match'] as const).map((t, i) => (
            <button
              key={t}
              type="button"
              data-step={i + 1}
              aria-pressed={step === i + 1}
              onClick={() => {
                stop();
                setStep(i + 1);
              }}
            >
              <i>{i + 1}</i>
              {t}
            </button>
          ))}
          <button type="button" className="snap-replay" aria-label="Play the receipt demo again" onClick={play}>
            <svg className="ico" aria-hidden="true">
              <use href="#i-arrow" />
            </svg>
          </button>
        </div>
      </div>
      <p className="sr" aria-live="polite">
        {step === 1 ? 'Snapping the receipt' : step === 2 ? `Read: ${receipt.supplier}, ${receipt.total}` : `Matched to ${bank.label}, ${bank.amount}`}
      </p>
    </div>
  );
}

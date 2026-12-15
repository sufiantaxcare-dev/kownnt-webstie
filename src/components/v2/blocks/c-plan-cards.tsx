'use client';
/*
 * The moving part of PlanCards (plan-cards.tsx), as on the home page: the price counts up when seen, ticks
 * arrive in turn, the stepper and the firm slider work the sums out with lib/price-calc.ts. The server
 * renders the end state (all ticks shown, slider at 10), so the cards read the same without scripts.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { businessPrice, firmPrice, money, type Pricing } from '@/lib/price-calc';

const BUSINESS = [
  'Bank feeds and AI bookkeeping',
  'Invoices, quotes and reminders',
  'Receipts read by AI',
  'VAT worked out and checked',
  'Reports and management pack',
  'iPhone and Android apps',
  'Your accountant, free',
  'Ask your books anything',
];
const FIRM = ['Every client in one view', 'You or the client can pay', 'Questions and approvals in one place'];
const FIRM_MAX = 50;
const FIRM_START = 10;

const Icon = ({ id }: { id: string }): React.JSX.Element => (
  <svg className="ico" aria-hidden="true">
    <use href={`#${id}`} />
  </svg>
);
const clients = (n: number): string => `${n} ${n === 1 ? 'client' : 'clients'}`;
const ease = (k: number): number => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);

export function CPlanCards({
  variant,
  pricing,
  startUrl,
  firmHref,
}: {
  variant: 'full' | 'short';
  pricing: Pricing;
  startUrl: string;
  firmHref: string;
}): React.JSX.Element {
  const full = variant === 'full';
  const total = BUSINESS.length + (full ? FIRM.length : 0);
  const [biz, setBiz] = useState(1);
  const [firm, setFirm] = useState(FIRM_START);
  const [lit, setLit] = useState(total);
  const [shown, setShown] = useState<string | null>(null);
  const [bump, setBump] = useState(false);
  const plansRef = useRef<HTMLDivElement>(null);
  const calcRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const uid = useId();
  const bizRef = useRef(biz);
  bizRef.current = biz;

  const b = businessPrice(biz, pricing);
  const f = firmPrice(firm, pricing);
  const each = firmPrice(1, pricing).each;

  // Ticks in turn and the price counting up, once the cards are seen.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = plansRef.current;
    if (!el) return;
    setLit(0);
    if (full) setFirm(1);
    const timers: number[] = [];
    let raf = 0;
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        for (let i = 0; i < total; i++) timers.push(window.setTimeout(() => setLit(i + 1), 250 + i * 70));
        const target = pricing.perBusinessPence / 100;
        const t0 = performance.now();
        const step = (now: number): void => {
          const k = ease((now - t0) / 900);
          setShown(bizRef.current === 1 && k < 1 ? `£${Math.round(target * k)}` : null);
          if (k < 1 && bizRef.current === 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(raf);
    };
  }, [full, total, pricing.perBusinessPence]);

  // The firm slider sweeps from 1 to 10 when seen, unless someone has moved it.
  useEffect(() => {
    if (!full || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = calcRef.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (touched.current) return;
        const t0 = performance.now();
        const step = (now: number): void => {
          if (touched.current) return;
          const k = ease((now - t0) / 1400);
          setFirm(1 + Math.round((FIRM_START - 1) * k));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [full]);

  useEffect(() => {
    if (!bump) return;
    const t = window.setTimeout(() => setBump(false), 220);
    return () => window.clearTimeout(t);
  }, [bump]);

  const stepBiz = (d: number): void => {
    const n = Math.min(20, Math.max(1, biz + d));
    if (n === biz) return;
    setShown(null);
    setBiz(n);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setBump(true);
  };

  let li = 0;
  const tick = (text: string): React.JSX.Element => {
    const i = li++;
    return (
      <li key={text} className={i < lit ? 'in' : undefined}>
        <Icon id="i-check" />
        {text}
      </li>
    );
  };

  return (
    <div className={`plans bk-plans-grid${full ? '' : ' bk-short'}`} ref={plansRef}>
      <div className="plan main" data-rv="">
        <div className="phead">
          <h3>kownt.ai for business</h3>
          <span className="pbadge">
            <Icon id="i-spark" />
            Everything included
          </span>
        </div>
        <div className="prow">
          <div className="price">
            <b className={`num${bump ? ' bump' : ''}`}>{shown ?? money(b.net)}</b>
            <span>{biz === 1 ? '+ VAT a month, per business' : `+ VAT a month for ${biz} businesses`}</span>
          </div>
          <div className="stepper" role="group" aria-label="Number of businesses">
            <span className="st-l" aria-hidden="true">
              Businesses
            </span>
            <button type="button" data-step="-1" aria-label="One fewer business" disabled={biz <= 1} onClick={() => stepBiz(-1)}>
              −
            </button>
            <output aria-live="polite">{biz}</output>
            <button type="button" data-step="1" aria-label="One more business" disabled={biz >= 20} onClick={() => stepBiz(1)}>
              +
            </button>
          </div>
        </div>
        <p className="small num bk-gross">{money(b.gross)} a month including VAT</p>
        <ul>{BUSINESS.map(tick)}</ul>
        <div className="pcta">
          <a className="btn btn-primary" href={startUrl}>
            Start {pricing.trialDays}-day free trial <Icon id="i-arrow" />
          </a>
          <ol className="trial" aria-label="How the free trial works">
            <li>
              <i></i>
              <b>Today</b>
              <span>Start free, no card needed</span>
            </li>
            <li>
              <i></i>
              <b>Day {pricing.trialDays}</b>
              <span>{money(pricing.perBusinessPence)} + VAT a month if you stay. Cancel any time.</span>
            </li>
          </ol>
        </div>
      </div>
      {full ? (
        <div className="plan firm" data-rv="" style={{ '--d': '.1s' } as React.CSSProperties}>
          <h3>For accountants and bookkeepers</h3>
          <div className="price">
            <b>Free</b>
            <span>firm account</span>
          </div>
          <p className="small">
            When the firm pays, each client is {money(each)} + VAT a month, a {pricing.partnerDiscountPercent}% partner discount.
          </p>
          <div className="fcalc" ref={calcRef}>
            <div className="fc-top">
              <label htmlFor={uid}>If your firm pays for</label>
              <b>{clients(firm)}</b>
            </div>
            <input
              type="range"
              id={uid}
              min="1"
              max={FIRM_MAX}
              value={firm}
              aria-valuetext={clients(firm)}
              style={{ '--fp': `${(((firm - 1) / (FIRM_MAX - 1)) * 100).toFixed(1)}%` } as React.CSSProperties}
              onChange={(e) => {
                touched.current = true;
                setFirm(Number(e.target.value));
              }}
            />
            <div className="fc-out">
              <span className="num bk-firm-net">{money(f.net)} + VAT a month</span>
              <span className="fc-save">
                You save <b className="num">{money(f.saving)}</b> a month
              </span>
            </div>
          </div>
          <ul>{FIRM.map(tick)}</ul>
          <a className="btn btn-ghost" href={firmHref}>
            Talk to us
          </a>
        </div>
      ) : (
        <p className="bk-plans-note">
          Accountant or bookkeeper? Your firm account is free. <a href={firmHref}>See the partner price</a>
        </p>
      )}
    </div>
  );
}

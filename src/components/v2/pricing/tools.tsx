'use client';

/*
 * Pricing page "work out your price" tools (docs/PAGES_DESIGN_PLAN.md, Pricing):
 *  - PriceCalc: how many businesses -> monthly price before VAT, VAT and total.
 *  - FirmCalc: how many clients a firm pays for -> what it pays at the partner price, and the saving.
 * Real prices only (content/site.ts via props). Results are announced to screen readers.
 */
import { useState } from 'react';
import { businessPrice, firmPrice, money, type Pricing } from '@/lib/price-calc';

export function PriceCalc({ pricing }: { pricing: Pricing }): React.JSX.Element {
  const [n, setN] = useState(1);
  const p = businessPrice(n, pricing);
  return (
    <div className="pp-tool" id="ppCalc" data-glow="">
      <p className="eyebrow">For your business</p>
      <h3 className="h2">How many businesses?</h3>
      <div className="pp-stepper" role="group" aria-label="Number of businesses">
        <button type="button" data-step="-1" aria-label="One fewer business" disabled={p.count <= 1} onClick={() => setN(p.count - 1)}>
          −
        </button>
        <span className="pp-count num" aria-hidden="true" key={p.count}>
          {p.count}
        </span>
        <button type="button" data-step="1" aria-label="One more business" disabled={p.count >= 20} onClick={() => setN(p.count + 1)}>
          +
        </button>
      </div>
      <dl className="pp-lines">
        <div>
          <dt>
            {p.count} × {money(pricing.perBusinessPence)}
          </dt>
          <dd className="pp-net num">{money(p.net)}</dd>
        </div>
        <div>
          <dt>VAT at {pricing.vatPercent}%</dt>
          <dd className="num">{money(p.vat)}</dd>
        </div>
        <div className="pp-sum">
          <dt>A month in all</dt>
          <dd className="pp-total num" key={p.gross}>
            {money(p.gross)}
          </dd>
        </div>
      </dl>
      <p className="sr" aria-live="polite">
        {p.count} {p.count === 1 ? 'business' : 'businesses'}: {money(p.net)} plus {money(p.vat)} VAT, {money(p.gross)} a month.
      </p>
      <p className="pp-fine">All on one bill. Add or remove a business at any time and your bill follows, to the day.</p>
    </div>
  );
}

export function FirmCalc({ pricing }: { pricing: Pricing }): React.JSX.Element {
  const [n, setN] = useState(5);
  const f = firmPrice(n, pricing);
  const max = 50;
  return (
    <div className="pp-tool" id="ppFirm" data-glow="">
      <p className="eyebrow">For accountants</p>
      <h3 className="h2">Clients you pay for</h3>
      <label className="pp-range">
        <span className="sr">Number of clients</span>
        <input
          type="range"
          min={1}
          max={max}
          value={f.clients}
          onChange={(e) => setN(Number(e.target.value))}
          onInput={(e) => setN(Number((e.target as HTMLInputElement).value))}
          style={{ '--v': `${((f.clients - 1) / (max - 1)) * 100}%` } as React.CSSProperties}
        />
        <span className="pp-range-val num">
          {f.clients} {f.clients === 1 ? 'client' : 'clients'}
        </span>
      </label>
      <dl className="pp-lines">
        <div>
          <dt>Partner price each</dt>
          <dd className="num">{money(f.each)}</dd>
        </div>
        <div className="pp-sum">
          <dt>Your firm pays + VAT</dt>
          <dd className="pp-firm-net num" key={f.net}>
            {money(f.net)}
          </dd>
        </div>
      </dl>
      <p className="pp-firm-save">
        That is <b className="num" key={f.saving}>{money(f.saving)}</b> a month less than {f.clients} {f.clients === 1 ? 'business' : 'businesses'} at the normal price.
      </p>
      <p className="sr" aria-live="polite">
        {f.clients} clients: your firm pays {money(f.net)} plus VAT, saving {money(f.saving)} a month.
      </p>
      <p className="pp-fine">Or let the client pay. You choose, client by client. The firm itself is free.</p>
    </div>
  );
}

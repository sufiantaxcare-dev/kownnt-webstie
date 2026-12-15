'use client';

/*
 * Accountants page: "choose who pays, client by client" (docs/PAGES_DESIGN_PLAN.md). Four sample
 * clients, clearly labelled; flip each between "We pay" and "Client pays" and the firm's monthly bill
 * follows at the real partner price (lib/price-calc.ts with the prices from content/site.ts).
 */
import { useState } from 'react';
import { firmPrice, money, type Pricing } from '@/lib/price-calc';

type Payer = 'firm' | 'client';
const CLIENTS: Array<{ name: string; kind: string; start: Payer }> = [
  { name: 'Riverside Joinery', kind: 'Limited company · VAT', start: 'firm' },
  { name: 'Harbour View Café', kind: 'Sole trader · VAT', start: 'firm' },
  { name: 'Northfield Plumbing', kind: 'Sole trader', start: 'client' },
  { name: 'Willow Hair Studio', kind: 'Partnership', start: 'client' },
];

export function ClientSwitcher({ pricing }: { pricing: Pricing }): React.JSX.Element {
  const [pay, setPay] = useState<Payer[]>(() => CLIENTS.map((c) => c.start));
  const ours = pay.filter((p) => p === 'firm').length;
  const each = firmPrice(1, pricing).each;
  const net = each * ours;
  const vat = Math.round((net * pricing.vatPercent) / 100);

  return (
    <div className="ac-sw" id="acClients">
      <div className="ac-sw-top">
        <b>Your clients</b>
        <span className="pr-panel-tag">Sample firm</span>
      </div>
      <ul className="ac-list">
        {CLIENTS.map((c, k) => {
          const p = pay[k] ?? c.start;
          return (
            <li key={c.name} className="ac-client" data-k={k} data-pay={p}>
              <span className="ac-av" aria-hidden="true">
                {c.name
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')}
              </span>
              <span className="ac-cn">
                <b>{c.name}</b>
                <small>{c.kind}</small>
              </span>
              <span className="ac-seg" role="group" aria-label={`Who pays for ${c.name}`}>
                <button type="button" data-pay="firm" aria-pressed={p === 'firm'} onClick={() => setPay((v) => v.map((x, i) => (i === k ? 'firm' : x)))}>
                  We pay
                </button>
                <button type="button" data-pay="client" aria-pressed={p === 'client'} onClick={() => setPay((v) => v.map((x, i) => (i === k ? 'client' : x)))}>
                  Client pays
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="ac-bill">
        <div>
          <span className="ac-bill-l">Your firm’s monthly bill</span>
          <span className="ac-bill-d">
            {ours} {ours === 1 ? 'client' : 'clients'} × {money(each)} + VAT
          </span>
        </div>
        <span className="ac-bill-net num" key={net}>
          {money(net)}
        </span>
      </div>
      <p className="ac-sw-fine">
        {money(net + vat)} with VAT. Clients who pay for themselves cost your firm nothing.
      </p>
      <p className="sr" aria-live="polite">
        You pay for {ours} of {CLIENTS.length} clients: {money(net)} plus VAT a month.
      </p>
    </div>
  );
}

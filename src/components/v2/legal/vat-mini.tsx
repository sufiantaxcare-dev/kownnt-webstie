'use client';

import { useEffect, useState } from 'react';
import { PATTERNS, fmt, upcoming } from './vat-deadlines';

/*
 * Resources: the live preview on the VAT tool card. Pick a quarter pattern and see when the next
 * return is due, worked out from today with the same rules as the full checker (vat-deadlines.tsx).
 * The date is filled in after loading, so a page built weeks ago never shows an old date.
 */
const QUARTERS = PATTERNS.filter((p) => p.id !== 'monthly');

export function VatMini(): React.JSX.Element {
  const [id, setId] = useState(QUARTERS[0]?.id ?? 'mar');
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const pattern = QUARTERS.find((p) => p.id === id) ?? QUARTERS[0];
  const next = today && pattern ? upcoming(pattern, today, 1)[0] : undefined;

  return (
    <div className="r4-vat">
      <div className="r4-vat-pick" role="group" aria-label="Your VAT quarters end in">
        {QUARTERS.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => setId(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="r4-vat-next" aria-live="polite" key={id}>
        <span className="r4-vat-label">Next return and payment due</span>
        <strong className="r4-vat-date num">{next ? fmt(next.due) : '…'}</strong>
        <span className="r4-vat-for">{next ? `For the quarter ending ${fmt(next.periodEnd)}` : ''}</span>
      </div>
    </div>
  );
}

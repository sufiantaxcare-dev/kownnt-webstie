'use client';

import { useId, useState } from 'react';
import { site } from '@/content/site';
import { type IconName } from './icons';

export type FaqItem = { q: string; a: string; icon?: IconName; link?: { href: string; label: string } };

/**
 * FAQ in the style most SaaS sites use: heading and a "still got a question"
 * card on the left, a clean accordion with hairline dividers on the right.
 * One answer open at a time; the answer slides open in place.
 */
export function FaqExplorer({
  items,
  titleId,
  title,
  lede = 'Quick answers to what people ask before they start.',
}: {
  items: readonly FaqItem[];
  titleId: string;
  title: string;
  lede?: string;
}): React.JSX.Element {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();

  return (
    <div className="k-fq">
      <div className="k-fq-side">
        <p className="k-eyebrow">FAQ</p>
        <h2 id={titleId}>{title}</h2>
        <p className="k-fq-lede">{lede}</p>
        <div className="k-fq-help">
          <p className="k-fq-help-title">Still got a question?</p>
          <p className="k-fq-help-text">Our team replies Monday to Friday.</p>
          <div className="k-fq-help-links">
            <a className="k-btn k-btn-white k-btn-sm" href={`mailto:${site.email}`}>
              Email us
            </a>
            <a className="k-btn k-btn-ghost k-btn-sm" href={site.demoUrl}>
              Book a demo
            </a>
          </div>
        </div>
      </div>

      <ul className="k-fq-list">
        {items.map((f, i) => {
          const on = open === i;
          return (
            <li key={f.q} className="k-fq-item" data-open={on || undefined}>
              <h3>
                <button
                  type="button"
                  id={`${base}-q-${i}`}
                  className="k-fq-q"
                  aria-expanded={on}
                  aria-controls={`${base}-a-${i}`}
                  onClick={() => setOpen(on ? null : i)}
                >
                  <span>{f.q}</span>
                  <span className="k-fq-plus" aria-hidden />
                </button>
              </h3>
              <div id={`${base}-a-${i}`} role="region" aria-labelledby={`${base}-q-${i}`} className="k-fq-a" inert={!on}>
                <div className="k-fq-a-inner">
                  <p>{f.a}</p>
                  {f.link ? (
                    <a className="k-fq-link" href={f.link.href}>
                      {f.link.label} <span aria-hidden>→</span>
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

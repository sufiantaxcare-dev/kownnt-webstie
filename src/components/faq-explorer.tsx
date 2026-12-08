'use client';

import { useId, useRef, useState } from 'react';
import { site } from '@/content/site';
import { Icon, type IconName } from './icons';

export type FaqItem = { q: string; a: string; icon?: IconName; link?: { href: string; label: string } };

/**
 * FAQ as an explorer: numbered questions on the left, the chosen answer in a
 * large card on the right. Built as vertical tabs (arrow keys, Home and End
 * move between questions). On phones the answer opens under its question.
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
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = items[active] ?? items[0];

  if (!current) return <></>;

  const onKey = (e: React.KeyboardEvent, i: number): void => {
    const last = items.length - 1;
    const next =
      e.key === 'ArrowDown' ? (i === last ? 0 : i + 1) : e.key === 'ArrowUp' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const answer = (f: FaqItem): React.JSX.Element => (
    <>
      <p className="k-fx-answer">{f.a}</p>
      {f.link ? (
        <a className="k-more" href={f.link.href}>
          {f.link.label} <span aria-hidden>→</span>
        </a>
      ) : null}
    </>
  );

  return (
    <div className="k-fx">
      <div className="k-fx-side">
        <p className="k-eyebrow">FAQ</p>
        <h2 id={titleId}>{title}</h2>
        <p className="k-fx-lede">{lede}</p>
        <div className="k-fx-list" role="tablist" aria-orientation="vertical" aria-labelledby={titleId}>
          {items.map((f, i) => {
            const on = i === active;
            return (
              <div key={f.q} className="k-fx-item" data-on={on || undefined}>
                <button
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  id={`${base}-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={`${base}-panel`}
                  tabIndex={on ? 0 : -1}
                  className="k-fx-q"
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  <span className="k-fx-n" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="k-fx-q-text">{f.q}</span>
                  <span className="k-fx-chev" aria-hidden />
                </button>
                {/* Phones: the answer opens here. Hidden on wider screens, where the card shows it. */}
                {on ? (
                  <div className="k-fx-inline">
                    {answer(f)}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="k-fx-panel-wrap">
        <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${active}`} className="k-fx-panel" key={active}>
          <span className="k-fx-icon">
            <Icon name={current.icon ?? 'question'} size={28} />
          </span>
          <p className="k-fx-count">
            Question {active + 1} of {items.length}
          </p>
          <h3>{current.q}</h3>
          {answer(current)}
          <div className="k-fx-nav">
            <button type="button" onClick={() => setActive(active === 0 ? items.length - 1 : active - 1)} aria-label="Previous question">
              ←
            </button>
            <span className="k-fx-dots" aria-hidden>
              {items.map((f, i) => (
                <span key={f.q} data-on={i === active || undefined} />
              ))}
            </span>
            <button type="button" onClick={() => setActive(active === items.length - 1 ? 0 : active + 1)} aria-label="Next question">
              →
            </button>
          </div>
        </div>
        <div className="k-fx-ask">
          <span className="k-fx-ask-icon">
            <Icon name="mail" size={20} />
          </span>
          <p>
            <strong>Still got a question?</strong> Our team replies Monday to Friday.
          </p>
          <div className="k-fx-ask-links">
            <a className="k-btn k-btn-white k-btn-sm" href={`mailto:${site.email}`}>
              Email us
            </a>
            <a className="k-btn k-btn-ghost k-btn-sm" href={site.demoUrl}>
              Book a demo
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

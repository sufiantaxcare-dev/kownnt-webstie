'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Icon, type IconName } from './icons';

export type FeatureTab = {
  id: string;
  label: string;
  icon: IconName;
  title: string;
  text: string;
  points: readonly string[];
  visual: React.ReactNode;
  note?: string;
};

const AUTO_MS = 7000;

/**
 * Home page features as one showcase: a list of features on the left, the chosen
 * one's picture and details on the right. Moves on by itself every few seconds
 * until the visitor picks a tab (never with reduced motion). All panels are in the
 * page for search engines; only the chosen one shows.
 */
export function FeatureTabs({ tabs }: { tabs: readonly FeatureTab[] }): React.JSX.Element {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);
  const [paused, setPaused] = useState(false);
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const root = useRef<HTMLDivElement | null>(null);

  // Start the slow tour only when the showcase is on screen and motion is welcome.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPaused(!e?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    setAuto(true);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || paused) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % tabs.length), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [auto, paused, active, tabs.length]);

  const choose = (i: number, focus = false): void => {
    setAuto(false);
    setActive(i);
    if (focus) refs.current[i]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, i: number): void => {
    const last = tabs.length - 1;
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? i === last
          ? 0
          : i + 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? i === 0
            ? last
            : i - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    choose(next, true);
  };

  return (
    <div
      ref={root}
      className="k-ft"
      data-auto={(auto && !paused) || undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="k-ft-tabs" role="tablist" aria-label="kownt.ai features">
        {tabs.map((t, i) => {
          const on = i === active;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${base}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${base}-panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              className="k-ft-tab"
              data-on={on || undefined}
              onClick={() => choose(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span className="k-ft-tab-icon">
                <Icon name={t.icon} size={20} />
              </span>
              <span className="k-ft-tab-label">{t.label}</span>
              {/* Restarts on each tab so the bar shows time to the next one. */}
              <span className="k-ft-progress" aria-hidden key={`${active}-${auto}`} />
            </button>
          );
        })}
      </div>

      {tabs.map((t, i) => (
        <div
          key={t.id}
          id={`${base}-panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${t.id}`}
          className="k-ft-panel"
          hidden={i !== active}
        >
          <div className="k-ft-copy">
            <span className="k-feature-icon">
              <Icon name={t.icon} />
            </span>
            <h3>{t.title}</h3>
            <p className="k-ft-text">{t.text}</p>
            <ul className="k-ticks">
              {t.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {t.note ? <p className="k-fineprint k-left">{t.note}</p> : null}
          </div>
          <div className="k-ft-stage">{t.visual}</div>
        </div>
      ))}
    </div>
  );
}

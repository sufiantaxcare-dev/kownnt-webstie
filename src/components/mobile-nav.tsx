'use client';

import { useEffect, useRef, useState } from 'react';
import type { NavGroup, NavItem } from '@/content/pages';
import { site } from '@/content/site';

/** The menu button and sheet shown below 900px: each group folds open with a tap. Esc and any link close it. */
export function MobileNav({ groups, logInUrl }: { groups: NavGroup[]; logInUrl: string }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    sheet.current?.querySelector<HTMLElement>('a, summary')?.focus();
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
        return;
      }
      if (e.key !== 'Tab' || !sheet.current) return;
      // Keep focus inside the open menu. Links inside closed groups can't be seen, so they don't count.
      const items = Array.from(sheet.current.querySelectorAll<HTMLElement>('a, summary')).filter((el) => el.offsetParent !== null);
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = (): void => setOpen(false);

  const row = (i: NavItem): React.JSX.Element => (
    <li key={i.href}>
      <a className="k-sheet-row" href={i.href} onClick={close}>
        <span className="k-nav-thumb">{i.image ? <img src={i.image} alt="" width={160} height={160} loading="lazy" decoding="async" /> : null}</span>
        <span className="k-sheet-row-text">
          <strong>{i.label}</strong>
          {i.blurb ? <span>{i.blurb}</span> : null}
        </span>
      </a>
    </li>
  );

  return (
    <>
      <button
        ref={button}
        type="button"
        className="k-menu-btn"
        aria-expanded={open}
        aria-controls="k-mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="k-menu-icon" data-open={open} aria-hidden />
      </button>
      <div id="k-mobile-menu" ref={sheet} className="k-sheet" hidden={!open}>
        <ul>
          {groups.map((g) =>
            g.href ? (
              <li key={g.label}>
                <a href={g.href} onClick={close}>
                  {g.label}
                </a>
              </li>
            ) : (
              <li key={g.label}>
                <details className="k-sheet-group">
                  <summary>{g.label}</summary>
                  <ul className="k-sheet-rows">
                    {g.items.map(row)}
                    {g.footer ? (
                      <li>
                        <a className="k-sheet-foot" href={g.footer.href} onClick={close}>
                          {g.footer.label} <span aria-hidden>→</span>
                        </a>
                      </li>
                    ) : null}
                  </ul>
                </details>
              </li>
            ),
          )}
        </ul>
        <div className="k-sheet-cta">
          <a className="k-btn k-btn-primary k-btn-lg" href={site.getStartedUrl}>
            Start your free trial <span aria-hidden>→</span>
          </a>
          <a className="k-btn k-btn-ghost k-btn-lg" href={logInUrl}>
            Log in
          </a>
          <p>{site.pricing.trialDays}-day free trial. Cancel any time.</p>
        </div>
      </div>
    </>
  );
}

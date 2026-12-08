'use client';

import { useEffect, useRef, useState } from 'react';
import type { NavGroup } from '@/content/pages';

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
                  <ul>
                    {g.items.map((i) => (
                      <li key={i.href}>
                        <a href={i.href} onClick={close}>
                          {i.label}
                        </a>
                      </li>
                    ))}
                    {g.footer ? (
                      <li>
                        <a href={g.footer.href} onClick={close}>
                          {g.footer.label}
                        </a>
                      </li>
                    ) : null}
                  </ul>
                </details>
              </li>
            ),
          )}
          <li>
            <a href={logInUrl}>Log in</a>
          </li>
        </ul>
      </div>
    </>
  );
}

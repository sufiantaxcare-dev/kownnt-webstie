'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { NavGroup } from '@/content/pages';

/**
 * The desktop menu: top items open a panel of links. A click or Enter opens a
 * panel; with a mouse it also opens on hover. Esc, a click elsewhere or
 * moving focus out closes it. Hidden below 900px, where MobileNav takes over.
 */
export function MainNav({ groups }: { groups: NavGroup[] }): React.JSX.Element {
  const [open, setOpen] = useState<string | null>(null);
  const nav = useRef<HTMLElement>(null);
  const closeTimer = useRef<number>(0);
  const openTimer = useRef<number>(0);
  const pathname = usePathname();

  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      const button = nav.current?.querySelector<HTMLButtonElement>(`[data-group="${open}"]`);
      setOpen(null);
      button?.focus();
    };
    const onClick = (e: MouseEvent): void => {
      if (!nav.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, [open]);

  const isCurrent = (href: string): boolean => href === pathname;
  const groupCurrent = (g: NavGroup): boolean =>
    (g.href ? isCurrent(g.href) : false) || g.items.some((i) => isCurrent(i.href)) || (g.footer ? isCurrent(g.footer.href) : false);

  // Hover: wait a moment before opening, so a pointer passing over the menu doesn't flash a panel open.
  // Once a panel is open, moving to the next item switches straight away. Leaving waits before closing.
  const hoverOpen = (label: string) => (e: React.PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    if (open) setOpen(label);
    else openTimer.current = window.setTimeout(() => setOpen(label), 200);
  };
  const hoverClose = (e: React.PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 250);
  };

  return (
    <nav
      ref={nav}
      className="k-nav"
      aria-label="Main"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
      }}
    >
      <ul>
        {groups.map((g) => {
          if (g.href) {
            return (
              <li key={g.label}>
                <a href={g.href} aria-current={isCurrent(g.href) ? 'page' : undefined}>
                  {g.label}
                </a>
              </li>
            );
          }
          const id = `k-menu-${g.label.toLowerCase()}`;
          const isOpen = open === g.label;
          return (
            <li key={g.label} className="k-nav-group" onPointerEnter={hoverOpen(g.label)} onPointerLeave={hoverClose}>
              <button
                type="button"
                data-group={g.label}
                className="k-nav-btn"
                aria-expanded={isOpen}
                aria-controls={id}
                data-current={groupCurrent(g) || undefined}
                onClick={() => {
                  window.clearTimeout(openTimer.current);
                  setOpen(isOpen ? null : g.label);
                }}
              >
                {g.label}
                <span className="k-nav-caret" aria-hidden />
              </button>
              {/* Rows: square photo, name, one grey line. Four or more links go into two columns. */}
              <div id={id} className="k-nav-panel" hidden={!isOpen} data-two-cols={g.items.length >= 4 || undefined}>
                <ul className="k-nav-rows">
                  {g.items.map((i) => (
                    <li key={i.href}>
                      <a href={i.href} aria-current={isCurrent(i.href) ? 'page' : undefined}>
                        <span className="k-nav-thumb">
                          {/* Small (about 4 KB each) and loaded up front, so photos are there the moment a panel opens. */}
                          {i.image ? <img src={i.image} alt="" width={160} height={160} decoding="async" /> : null}
                        </span>
                        <span className="k-nav-row-text">
                          <strong>{i.label}</strong>
                          {i.blurb ? <span>{i.blurb}</span> : null}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                {g.footer ? (
                  <a className="k-nav-panel-foot" href={g.footer.href}>
                    {g.footer.label} <span aria-hidden>→</span>
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { NavGroup } from '@/content/pages';
import type { NavFeature } from '@/content/nav-features';

type Props = { groups: NavGroup[]; features?: Record<string, NavFeature>; logInUrl: string; startUrl: string };

/*
 * The new-design header (Dec 2026), on every page in app/(v2).
 *  - Desktop: Product, Solutions and Resources open a panel of pages (click, Enter, or hover with a mouse);
 *    Esc, a click elsewhere or leaving closes it. Pricing is a plain link.
 *    Panel layout (18 Dec 2026, like the getbasis.ai menu): a small grey label in capitals, plain text links, and a
 *    featured card with a photo on the right (content/nav-features.ts).
 *  - Phones: the menu button opens a sheet with every page.
 *  - It turns solid once the page scrolls, and navy over dark bands (.app, .close, .foot, or anything
 *    marked data-hdr-dark="true", which the film section sets while its lights are down).
 */
export function SiteHeader({ groups, features = {}, logInUrl, startUrl }: Props): React.JSX.Element {
  const [open, setOpen] = useState<string | null>(null);
  const [x, setX] = useState(0);
  const [sheet, setSheet] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const timer = useRef(0);

  useEffect(() => {
    const hdr = ref.current;
    if (!hdr) return;
    let raf = 0;
    const update = (): void => {
      raf = 0;
      hdr.dataset.scrolled = String(window.scrollY > 8);
      const h = hdr.offsetHeight;
      const dark = Array.from(document.querySelectorAll<HTMLElement>('.app,.close,.foot,[data-block="navy-band"],[data-hdr-dark="true"]')).some((s) => {
        const b = s.getBoundingClientRect();
        const inset = s.dataset.hdrDark === 'true' ? b.height * 0.09 : 0;
        return b.top + inset <= h && b.bottom - inset >= 36;
      });
      hdr.dataset.dark = String(dark);
    };
    const queue = (): void => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    // The film section dims without the page scrolling (when the film starts): watch its marker too.
    const mo = new MutationObserver(queue);
    document.querySelectorAll('[data-hdr-dark]').forEach((el) => mo.observe(el, { attributes: true, attributeFilter: ['data-hdr-dark'] }));
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      mo.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open && !sheet) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      if (open) ref.current?.querySelector<HTMLButtonElement>(`.nav button[data-group="${open}"]`)?.focus();
      setOpen(null);
      setSheet(false);
    };
    const onClick = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, [open, sheet]);

  const hoverIn = (label: string) => (e: React.PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(timer.current);
    if (open) setOpen(label);
    else timer.current = window.setTimeout(() => setOpen(label), 180);
  };
  const hoverOut = (e: React.PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(null), 260);
  };
  const id = (label: string): string => `nav-${label.toLowerCase()}`;
  const withItems = groups.filter((g) => g.items.length > 0);

  // The card sits centred under its own button, kept inside the window.
  useLayoutEffect(() => {
    if (!open) return;
    const place = (): void => {
      const hdr = ref.current;
      const btn = hdr?.querySelector<HTMLElement>(`.nav button[data-group="${open}"]`);
      const card = hdr?.querySelector<HTMLElement>(`.nav-panel[data-group="${open}"]`);
      if (!hdr || !btn || !card) return;
      const b = btn.getBoundingClientRect();
      const half = card.offsetWidth / 2;
      const mid = b.left + b.width / 2;
      setX(Math.min(Math.max(mid, half + 16), window.innerWidth - half - 16) - hdr.getBoundingClientRect().left);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  return (
    <header className="hdr" id="hdr" ref={ref} data-scrolled="false" data-dark="false" data-menu={open ? 'open' : 'closed'}>
      <div className="wrap">
        <a className="brand" href="/" aria-label="kownt.ai home">
          <svg width="30" height="30" aria-hidden="true">
            <use href="#logo" />
          </svg>
          <span className="wm">
            kownt<span>.ai</span>
          </span>
        </a>
        <nav className="nav" aria-label="Main">
          {groups.map((g) =>
            g.items.length > 0 ? (
              <button
                key={g.label}
                type="button"
                data-group={g.label}
                aria-expanded={open === g.label}
                aria-controls={id(g.label)}
                onClick={() => setOpen(open === g.label ? null : g.label)}
                onPointerEnter={hoverIn(g.label)}
                onPointerLeave={hoverOut}
              >
                {g.label}
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chev" />
                </svg>
              </button>
            ) : (
              <a key={g.label} href={g.href}>
                {g.label}
              </a>
            ),
          )}
        </nav>
        <div className="hdr-actions">
          <a className="login" href={logInUrl}>
            Log in
          </a>
          <a className="btn btn-primary btn-sm" href={startUrl}>
            Start free trial
          </a>
          <a className="btn btn-ghost btn-sm app-mini" href="/app">
            Get the app
          </a>
        </div>
        <button
          className="menu-btn"
          id="menuBtn"
          type="button"
          aria-expanded={sheet}
          aria-controls="mnav"
          aria-label={sheet ? 'Close menu' : 'Open menu'}
          onClick={() => setSheet(!sheet)}
        >
          <svg className="ico" aria-hidden="true">
            <use href={sheet ? '#i-close' : '#i-menu'} />
          </svg>
        </button>
      </div>

      {withItems.map((g) => {
        const f = features[g.label];
        return (
          <div
            key={g.label}
            className="nav-panel"
            id={id(g.label)}
            data-group={g.label}
            data-feature={f ? 'true' : undefined}
            hidden={open !== g.label}
            style={{ left: x }}
            onPointerEnter={hoverIn(g.label)}
            onPointerLeave={hoverOut}
          >
            <div className="nav-panel-list">
              <p className="nav-panel-label">{g.label}</p>
              <ul>
                {g.items.map((i) => (
                  <li key={i.href}>
                    <a className="nav-row" href={i.href}>
                      {i.label}
                    </a>
                  </li>
                ))}
              </ul>
              {g.footer && !f ? (
                <a className="nav-panel-more" href={g.footer.href}>
                  {g.footer.label}
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-arrow" />
                  </svg>
                </a>
              ) : null}
            </div>
            {f ? (
              <a className="nav-feature" href={f.href}>
                <img src={f.image} alt="" width={600} height={560} loading="lazy" decoding="async" />
                <span className="nav-feature-in">
                  <span className="nav-feature-eyebrow">{f.eyebrow}</span>
                  <b>{f.title}</b>
                  <span className="nav-feature-go">
                    {f.cta}
                    <svg className="ico" aria-hidden="true">
                      <use href="#i-arrow" />
                    </svg>
                  </span>
                </span>
              </a>
            ) : null}
          </div>
        );
      })}

      <nav className="mnav" id="mnav" data-open={String(sheet)} aria-label="Mobile">
        {groups.map((g) =>
          g.items.length > 0 ? (
            <div className="mgroup" key={g.label}>
              <p>{g.label}</p>
              {g.items.map((i) => (
                <a key={i.href} href={i.href}>
                  {i.label}
                </a>
              ))}
              {g.footer ? <a href={g.footer.href}>{g.footer.label}</a> : null}
            </div>
          ) : (
            <a key={g.label} href={g.href}>
              {g.label}
            </a>
          ),
        )}
        <a href={logInUrl}>Log in</a>
        <a className="btn btn-primary" href={startUrl}>
          Start free trial
        </a>
      </nav>
    </header>
  );
}

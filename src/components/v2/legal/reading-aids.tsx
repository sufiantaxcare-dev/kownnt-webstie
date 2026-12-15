'use client';

import { useEffect, useState } from 'react';

/*
 * Reading aids for long pages (privacy, terms, support):
 *  - a copy-link button beside each numbered section heading ("Link copied" when done);
 *  - the reading time for the "x min left" label, worked out from the page's own words;
 *  - a back-to-top button once you are well down the page.
 * Everything works with the keyboard; without JavaScript the headings still link to themselves.
 */
const LINK_ICON =
  '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement('textarea');
    t.value = text;
    t.setAttribute('readonly', '');
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    t.remove();
    return ok;
  }
}

export function ReadingAids(): React.JSX.Element {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.lg-page');
    if (!root) return;

    // Reading time: about 220 words a minute.
    const line = root.querySelector<HTMLElement>('[data-readline]');
    const prose = root.querySelector<HTMLElement>('.prose');
    if (line && prose) {
      const words = (prose.textContent ?? '').trim().split(/\s+/).length;
      line.dataset.minutes = String(Math.max(1, Math.round(words / 220)));
    }

    // Copy-link buttons.
    const buttons: HTMLButtonElement[] = [];
    const timers: number[] = [];
    root.querySelectorAll<HTMLElement>('.prose > section[id]').forEach((sec) => {
      const h = sec.querySelector('h2');
      if (!h || sec.querySelector('.lg-copy')) return;
      const title = (h.textContent ?? '').replace(/^\s*\d+\.\s*/, '').trim();
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lg-copy';
      b.setAttribute('aria-label', `Copy a link to “${title}”`);
      b.innerHTML = `${LINK_ICON}<span class="lg-copy-t">Copy link</span>`;
      b.addEventListener('click', async () => {
        const ok = await copy(`${location.origin}${location.pathname}#${sec.id}`);
        const label = b.querySelector('.lg-copy-t');
        if (label) label.textContent = ok ? 'Link copied' : 'Could not copy';
        b.dataset.done = ok ? 'true' : 'false';
        b.setAttribute('aria-label', ok ? 'Link copied' : 'Could not copy the link');
        timers.push(
          window.setTimeout(() => {
            if (label) label.textContent = 'Copy link';
            delete b.dataset.done;
            b.setAttribute('aria-label', `Copy a link to “${title}”`);
          }, 2200),
        );
      });
      h.insertAdjacentElement('afterend', b);
      buttons.push(b);
    });

    // Back to top, and the "min left" label, once past the header.
    let raf = 0;
    const update = (): void => {
      raf = 0;
      const y = window.scrollY;
      setShow(y > 1100);
      if (line) line.dataset.on = String(y > 360);
    };
    const queue = (): void => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    return () => {
      window.removeEventListener('scroll', queue);
      if (raf) cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      buttons.forEach((b) => b.remove());
    };
  }, []);

  const toTop = (): void => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    const h = document.getElementById('page-title');
    if (h) {
      h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  };

  return (
    <button type="button" className="lg-top" data-show={show ? 'true' : 'false'} onClick={toTop} aria-label="Back to top" tabIndex={show ? 0 : -1}>
      <svg className="ico" aria-hidden="true">
        <use href="#i-arrow" />
      </svg>
    </button>
  );
}

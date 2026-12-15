'use client';

import { useEffect } from 'react';

/*
 * The shared motion layer for every page on the new design (docs/PAGES_DESIGN_PLAN.md, section 2).
 * Each effect has one job and stops when it is not needed:
 *  - data-rv / data-wipe / data-split: fade up, open out, or rise word by word when seen (adds "in").
 *  - .deco / .shape: background drawings animate only while on screen (adds "run").
 *  - data-count: a real figure counts up once when seen; the final text is in the HTML already.
 *  - data-glow: a soft light follows the mouse on cards (desktop mouse only).
 *  - data-drift: hero art moves slightly slower than the page (desktop only).
 *  - data-readline: a thin reading line under the header for long pages (fills with [data-read]).
 * Reduced motion: everything is shown at once and nothing moves.
 * The home page has its own script (components/v2/home-motion.ts); both only add classes, so they agree.
 */
export function PageMotion(): null {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pending = (): HTMLElement[] => Array.from(document.querySelectorAll<HTMLElement>('[data-rv]:not(.in),[data-wipe]:not(.in),[data-split]:not(.in)'));
    const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
    const cleanups: Array<() => void> = [];

    if (reduce || !('IntersectionObserver' in window)) {
      pending().forEach((el) => el.classList.add('in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    pending().forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    // Background drawings run only while on screen.
    const runIo = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.classList.toggle('run', e.isIntersecting);
    });
    document.querySelectorAll('.deco,.shape').forEach((el) => runIo.observe(el));
    cleanups.push(() => runIo.disconnect());

    // Count-ups: "£19", "25%", "1,200" -> counts the number part, keeps the rest.
    const countIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          countIo.unobserve(e.target);
          const el = e.target as HTMLElement;
          const final = el.textContent ?? '';
          const m = final.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/s);
          if (!m) continue;
          const pre = m[1] ?? '';
          const numText = m[2] ?? '0';
          const post = m[3] ?? '';
          const target = Number(numText.replace(/,/g, ''));
          const dp = (numText.split('.')[1] ?? '').length;
          const t0 = performance.now();
          const dur = 1100;
          const step = (t: number): void => {
            const k = Math.min(1, (t - t0) / dur);
            const v = target * (1 - Math.pow(1 - k, 3));
            el.textContent = k < 1 ? `${pre}${v.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp })}${post}` : final;
            if (k < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.6 },
    );
    counters.forEach((el) => countIo.observe(el));
    cleanups.push(() => countIo.disconnect());

    // Card glow follows a mouse pointer.
    const onMove = (e: PointerEvent): void => {
      if (e.pointerType !== 'mouse') return;
      const card = (e.target as Element | null)?.closest<HTMLElement>('[data-glow]');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    cleanups.push(() => document.removeEventListener('pointermove', onMove));

    // Hero art drift and the reading line, on one scroll handler.
    const drift = Array.from(document.querySelectorAll<HTMLElement>('[data-drift]'));
    const line = document.querySelector<HTMLElement>('[data-readline]');
    const read = document.querySelector<HTMLElement>('[data-read]');
    const wide = window.matchMedia('(min-width: 961px)');
    let raf = 0;
    const update = (): void => {
      raf = 0;
      const y = window.scrollY;
      if (wide.matches) for (const d of drift) d.style.setProperty('--sy', `${Math.min(y, 900) * 0.06}px`);
      if (line && read) {
        const r = read.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.6;
        const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
        line.style.setProperty('--p', p.toFixed(4));
        const left = line.querySelector<HTMLElement>('[data-readleft]');
        const mins = Number(line.dataset.minutes || 0);
        if (left && mins) left.textContent = p >= 0.98 ? 'Finished' : `${Math.max(1, Math.ceil(mins * (1 - p)))} min left`;
      }
    };
    const queue = (): void => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    if (drift.length || line) {
      update();
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
      cleanups.push(() => {
        window.removeEventListener('scroll', queue);
        window.removeEventListener('resize', queue);
        if (raf) cancelAnimationFrame(raf);
      });
    }

    return () => cleanups.forEach((f) => f());
  }, []);
  return null;
}

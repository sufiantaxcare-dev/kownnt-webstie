'use client';

/*
 * App page: the phone screens as a swipe carousel (docs/PAGES_DESIGN_PLAN.md). Scroll-snap does the
 * swiping; arrows and dots move it too, and the dot for the screen in the middle is aria-current.
 * The slides are server-rendered children, so the real screenshots load without this script.
 */
import { Children, useEffect, useRef, useState } from 'react';

export function Carousel({ labels, children }: { labels: string[]; children: React.ReactNode }): React.JSX.Element {
  const track = useRef<HTMLUListElement>(null);
  const [cur, setCur] = useState(0);
  const slides = Children.toArray(children);
  const last = slides.length - 1;

  useEffect(() => {
    const ul = track.current;
    if (!ul) return;
    let raf = 0;
    const update = (): void => {
      raf = 0;
      const items = Array.from(ul.children) as HTMLElement[];
      const mid = ul.scrollLeft + ul.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      items.forEach((li, i) => {
        const d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      // At either end of the track, the end slide counts as current even if it cannot reach the middle.
      if (ul.scrollLeft <= 2) best = 0;
      else if (ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 2) best = items.length - 1;
      setCur(best);
    };
    const queue = (): void => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    ul.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      ul.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const go = (i: number): void => {
    const ul = track.current;
    const li = ul?.children[Math.max(0, Math.min(last, i))] as HTMLElement | undefined;
    if (!ul || !li) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ul.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - ul.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="ap-car" id="apCarousel" role="region" aria-roledescription="carousel" aria-label="Screens from the app">
      <ul className="ap-track" ref={track} tabIndex={0} data-clip="">
        {slides.map((s, i) => (
          <li key={i} data-on={i === cur ? 'true' : 'false'} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}: ${labels[i] ?? ''}`}>
            {s}
          </li>
        ))}
      </ul>
      <div className="ap-ctrl">
        <button type="button" data-dir="-1" aria-label="Previous screen" disabled={cur <= 0} onClick={() => go(cur - 1)}>
          <svg className="ico" aria-hidden="true">
            <use href="#i-arrow" />
          </svg>
        </button>
        <div className="ap-dots">
          {slides.map((_, i) => (
            <button key={i} type="button" aria-label={`Show ${labels[i] ?? `screen ${i + 1}`}`} aria-current={i === cur ? 'true' : undefined} onClick={() => go(i)} />
          ))}
        </div>
        <button type="button" data-dir="1" aria-label="Next screen" disabled={cur >= last} onClick={() => go(cur + 1)}>
          <svg className="ico" aria-hidden="true">
            <use href="#i-arrow" />
          </svg>
        </button>
      </div>
    </div>
  );
}

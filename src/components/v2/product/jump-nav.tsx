'use client';

/*
 * Product page: sticky jump chips under the header. The chip for the section being read is marked
 * aria-current and scrolled into view inside the chip row (phones). Plain links without JavaScript.
 */
import { useEffect, useRef, useState } from 'react';

export function JumpNav({ items }: { items: ReadonlyArray<{ id: string; label: string }> }): React.JSX.Element {
  const [cur, setCur] = useState<string | null>(null);
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => Boolean(e));
    let raf = 0;
    const update = (): void => {
      raf = 0;
      const line = 150;
      let id: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.id;
      const last = els[els.length - 1];
      if (last && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = last.id;
      setCur(id);
    };
    const queue = (): void => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items]);

  useEffect(() => {
    const a = row.current?.querySelector<HTMLElement>('a[aria-current]');
    const ul = row.current;
    if (a && ul && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
  }, [cur]);

  return (
    <nav className="pr-jump" aria-label="On this page" data-stuck={cur ? 'true' : 'false'}>
      <div className="wrap">
        <ul ref={row} data-clip="">
          {items.map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`} aria-current={cur === i.id ? 'true' : undefined}>
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

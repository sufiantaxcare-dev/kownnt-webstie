'use client';

import { useEffect, useState } from 'react';

/*
 * Support page: type to filter the answers below (and their entries in "On this page").
 * Searches each answer's heading and text. With no match it offers the support email.
 * Without JavaScript the box is not shown and every answer stays visible.
 */
export function HelpSearch({ email }: { email: string }): React.JSX.Element {
  const [q, setQ] = useState('');
  const [count, setCount] = useState<number | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.prose > section[id]'));
    setTotal(sections.length);
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const s of sections) {
      const text = (s.textContent ?? '').toLowerCase();
      const hit = words.every((w) => text.includes(w));
      s.hidden = !hit;
      if (hit) n++;
      document.querySelectorAll<HTMLElement>(`.toc a[href="#${s.id}"]`).forEach((a) => {
        const li = a.closest('li');
        if (li) li.hidden = !hit;
      });
    }
    setCount(n);
  }, [q]);

  // A link to an answer the search is hiding (the topic tiles, "On this page"): clear the search, then go there.
  const [jump, setJump] = useState<string | null>(null);
  useEffect(() => {
    const onClick = (e: MouseEvent): void => {
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const id = a?.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target || !target.hidden || !target.matches('.prose > section')) return;
      e.preventDefault();
      setQ('');
      setJump(id ?? null);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  useEffect(() => {
    if (!jump || q !== '') return;
    const el = document.getElementById(jump);
    if (el && !el.hidden) {
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', `#${jump}`);
      setJump(null);
    }
  }, [jump, q, count]);

  const none = q.trim() !== '' && count === 0;
  return (
    <div className="lg-search" role="search">
      <label className="lg-search-box">
        <span className="sr">Search the answers</span>
        <svg className="ico" aria-hidden="true">
          <use href="#i-search" />
        </svg>
        <input id="helpSearch" type="search" placeholder="Search help, e.g. password, receipt, cancel" value={q} onChange={(e) => setQ(e.target.value)} onInput={(e) => setQ((e.target as HTMLInputElement).value)} autoComplete="off" />
        {q ? (
          <button type="button" className="lg-search-clear" onClick={() => setQ('')} aria-label="Clear the search">
            <svg className="ico" aria-hidden="true">
              <use href="#i-close" />
            </svg>
          </button>
        ) : null}
      </label>
      <p className="lg-search-count" aria-live="polite">
        {count === null ? '' : q.trim() ? `${count} ${count === 1 ? 'answer' : 'answers'} for “${q.trim()}”` : `${total} answers below`}
      </p>
      <div className="lg-search-none" hidden={!none}>
        <p>
          No answer matches that yet. Email <a href={`mailto:${email}?subject=kownt.ai%20support`}>{email}</a> and we’ll help.
        </p>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';

export type FindItem = { href: string; label: string; blurb?: string };

/** 404 page: type to find a page on the site (live pages only, passed in by the server). */
export function PageFinder({ pages }: { pages: FindItem[] }): React.JSX.Element {
  const [q, setQ] = useState('');
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const hits = words.length ? pages.filter((p) => words.every((w) => `${p.label} ${p.blurb ?? ''} ${p.href}`.toLowerCase().includes(w))).slice(0, 6) : [];
  return (
    <div className="nf-find" role="search">
      <label className="lg-search-box">
        <span className="sr">Find a page</span>
        <svg className="ico" aria-hidden="true">
          <use href="#i-search" />
        </svg>
        <input id="pageFind" type="search" placeholder="Search pages, e.g. pricing" value={q} onChange={(e) => setQ(e.target.value)} onInput={(e) => setQ((e.target as HTMLInputElement).value)} autoComplete="off" />
      </label>
      <p className="sr" aria-live="polite">
        {words.length ? `${hits.length} ${hits.length === 1 ? 'page' : 'pages'} found` : ''}
      </p>
      {hits.length ? (
        <ul className="nf-results">
          {hits.map((p, i) => (
            <li key={p.href} style={{ '--i': i } as React.CSSProperties}>
              <a href={p.href}>
                <strong>{p.label}</strong>
                {p.blurb ? <span>{p.blurb}</span> : null}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="nf-none" hidden={!(words.length > 0 && hits.length === 0)}>
        Nothing matches that. Try another word, or use the links below.
      </p>
    </div>
  );
}

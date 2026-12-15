'use client';
/*
 * The working part of FaqExplorer (faq-explorer.tsx), as on the home page: filter by topic and words,
 * highlight the words, count what is left, open the first match while searching, one question open at a
 * time, arrow / Home / End keys between questions. Everything is scoped to this block, so two can share a page.
 */
import { Fragment, useEffect, useId, useRef, useState } from 'react';

export type FaqExplorerItem = { q: string; a: string; topic?: string; link?: { href: string; label: string } };
export type FaqExplorerTopic = { id: string; label: string };

/** Text with every match of `q` (already lower case) wrapped in <mark>. */
function Marked({ text, q }: { text: string; q: string }): React.JSX.Element {
  if (!q) return <>{text}</>;
  const lo = text.toLowerCase();
  const out: React.ReactNode[] = [];
  let i = 0;
  let j: number;
  let k = 0;
  while ((j = lo.indexOf(q, i)) > -1) {
    out.push(<Fragment key={k++}>{text.slice(i, j)}</Fragment>, <mark key={k++}>{text.slice(j, j + q.length)}</mark>);
    i = j + q.length;
  }
  out.push(<Fragment key={k++}>{text.slice(i)}</Fragment>);
  return <>{out}</>;
}

export function CFaqExplorer({
  id,
  items,
  topics,
  eyebrow,
  title,
  help,
}: {
  id: string;
  items: ReadonlyArray<FaqExplorerItem>;
  topics: ReadonlyArray<FaqExplorerTopic>;
  eyebrow: string;
  title: React.ReactNode;
  help: { title: string; body: string; href: string; label: string } | null;
}): React.JSX.Element {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('all');
  const [open, setOpen] = useState(-1);
  const [seen, setSeen] = useState(false);
  const touched = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const shows = items.map((f) => (topic === 'all' || f.topic === topic) && (!q || `${f.q} ${f.a}`.toLowerCase().includes(q)));
  const n = shows.filter(Boolean).length;

  // Questions arrive in turn when the list is seen, then the first one opens.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = 0;
    const arrive = (): void => {
      setSeen(true);
      t = window.setTimeout(() => {
        if (!touched.current) setOpen((o) => (o === -1 ? 0 : o));
      }, reduced ? 0 : 900);
    };
    const el = listRef.current;
    if (reduced || !el) {
      arrive();
      return () => window.clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          io.disconnect();
          arrive();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  // While searching, open the first match so its highlighted answer shows.
  useEffect(() => {
    if (!q) return;
    if (open > -1 && shows[open]) return;
    const first = shows.indexOf(true);
    if (first > -1) setOpen(first);
  }, [q, topic]);

  const onKey = (e: React.KeyboardEvent<HTMLButtonElement>): void => {
    const bs = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('.fq:not(.out) button.fqb') ?? []);
    const k = bs.indexOf(e.currentTarget);
    let to = -1;
    if (e.key === 'ArrowDown') to = Math.min(bs.length - 1, k + 1);
    else if (e.key === 'ArrowUp') to = Math.max(0, k - 1);
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = bs.length - 1;
    if (to > -1) {
      e.preventDefault();
      bs[to]?.focus();
    }
  };

  const filtered = q !== '' || topic !== 'all';
  return (
    <div className="wrap">
      <div className="sec-head bk-faq-head">
        <span className="eyebrow" data-rv="">
          {eyebrow}
        </span>
        <h2 className="h1" id={`${id}-title`} data-rv="">
          {title}
        </h2>
        <div className="ftools" data-rv="">
          <div className="fsearch">
            <svg className="ico" aria-hidden="true">
              <use href="#i-search" />
            </svg>
            <input
              ref={inputRef}
              type="search"
              id={`${uid}-q`}
              placeholder="Search questions"
              aria-label="Search questions"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                touched.current = true;
                setQuery(e.target.value);
              }}
            />
            <button
              type="button"
              aria-label="Clear search"
              hidden={!query}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              ×
            </button>
          </div>
          {topics.length ? (
            <div className="ftopics" role="group" aria-label="Show questions about">
              {[{ id: 'all', label: 'All' }, ...topics].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-t={t.id}
                  aria-pressed={topic === t.id}
                  onClick={() => {
                    touched.current = true;
                    setTopic(t.id);
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          ) : null}
          <span className="fcount" aria-live="polite">
            {filtered ? (n === 1 ? '1 question' : `${n} questions`) : ''}
          </span>
          {help ? (
            <div className="fask">
              <span className="ci" aria-hidden="true">
                <svg className="ico">
                  <use href="#i-spark" />
                </svg>
              </span>
              <b>{help.title}</b>
              <p>{help.body}</p>
              <a className="btn btn-ghost" href={help.href}>
                {help.label}
              </a>
            </div>
          ) : null}
        </div>
      </div>
      <div>
        <div className="bk-faq-list" ref={listRef}>
          {items.map((f, i) => {
            const on = open === i;
            return (
              <div
                key={f.q}
                className={`fq${seen ? ' in' : ''}${shows[i] ? '' : ' out'}`}
                data-topic={f.topic}
                data-open={String(on)}
                style={{ '--i': String(i) } as React.CSSProperties}
              >
                <h3>
                  <button
                    type="button"
                    className="fqb"
                    id={`${uid}-b${i}`}
                    aria-expanded={on}
                    aria-controls={`${uid}-a${i}`}
                    onClick={() => {
                      touched.current = true;
                      setOpen(on ? -1 : i);
                    }}
                    onKeyDown={onKey}
                  >
                    <span className="fn" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="ft">
                      <Marked text={f.q} q={q} />
                    </span>
                    <span className="pmw" aria-hidden="true">
                      <svg className="ico pm">
                        <use href="#i-plus" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div className="fa" id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-b${i}`}>
                  <div>
                    <p>
                      <Marked text={f.a} q={q} />
                    </p>
                    {f.link ? (
                      <div className="fextra">
                        <a className="fgo" href={f.link.href}>
                          <span>{f.link.label}</span>
                          <svg className="ico" aria-hidden="true">
                            <use href="#i-arrow" />
                          </svg>
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="fnone" hidden={n > 0}>
          <b>No questions match that.</b>
          Try another word, or ask our team of accountants.
        </div>
      </div>
    </div>
  );
}

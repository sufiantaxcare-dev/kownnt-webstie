'use client';

import { useState } from 'react';
import type { ArticleMeta, Topic } from '@/content/blog';
import { site } from '@/content/site';

/** Where "Get new guides by email" goes: no newsletter list exists yet, so it asks us by email. */
const GUIDES_MAIL = `mailto:${site.email}?subject=Send%20me%20new%20kownt.ai%20guides`;

/**
 * New-design copy of components/blog-list.tsx (14 Dec 2026). Topic chips (with how many guides
 * each has) and the article cards. Without JavaScript every article shows; with it the chips
 * narrow the list. Planned articles only appear while developing, as cards marked "Coming soon".
 */
export function BlogList({
  topics,
  articles,
  planned,
  featured,
}: {
  topics: readonly Topic[];
  articles: ArticleMeta[];
  planned: ArticleMeta[];
  /** Shown big at the top of the page, so left out of "All guides" (but shown under its topic). */
  featured?: string;
}): React.JSX.Element {
  const [topic, setTopic] = useState<Topic | null>(null);
  const all = [...articles, ...planned];
  const shown = all.filter((a) => (topic === null ? a.slug !== featured : a.topic === topic));
  const count = (t: Topic | null): number => all.filter((a) => t === null || a.topic === t).length;

  return (
    <>
      {all.length > 0 ? (
      <div className="ct-topics" role="group" aria-label="Filter by topic">
        {[null, ...topics].map((t) => (
          <button key={t ?? 'all'} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>
            {t ?? 'All guides'}
            <span className="ct-topic-count num" aria-hidden="true">
              {count(t)}
            </span>
          </button>
        ))}
      </div>
      ) : null}
      <p className="sr" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'guide' : 'guides'}
        {topic ? ` about ${topic}` : ''}
      </p>

      <div className="ct-results" data-topic={topic ?? 'all'} key={topic ?? 'all'}>
      {shown.length > 0 ? (
        <ul className="ct-posts">
          {shown.map((a, i) => {
            const soon = a.status === 'planned';
            const body = (
              <>
                <span className="ct-post-img">
                  {a.cover ? <img src={a.cover} alt="" width={1200} height={675} loading="lazy" decoding="async" /> : null}
                  {soon ? <span className="ct-post-flag">Coming soon</span> : null}
                </span>
                <span className="ct-post-body">
                  <span className="ct-post-topic">{a.topic}</span>
                  <strong className="ct-post-title">{a.title}</strong>
                  <span className="ct-post-text">{a.description}</span>
                  <span className="ct-post-meta">
                    {a.readMinutes} min read
                    {/* Live articles have been checked by an accountant (content/blog.ts); drafts have not. */}
                    {a.status !== 'live' ? null : (
                      <>
                        {' '}
                        · <span className="ct-post-checked">Checked by an accountant</span>
                      </>
                    )}
                  </span>
                </span>
              </>
            );
            return (
              <li key={a.slug} style={{ '--i': Math.min(i, 8) } as React.CSSProperties}>
                {soon ? (
                  <div className="ct-post" data-soon="">
                    {body}
                  </div>
                ) : (
                  <a className="ct-post" href={`/blog/${a.slug}`}>
                    {body}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="ct-posts-empty">
          <p>
            <strong>{topic ? `No guides on ${topic} yet.` : 'No guides yet.'}</strong> New guides are on the way. Get them by email as soon as they are
            published.
          </p>
          <a className="btn btn-ghost btn-sm" href={GUIDES_MAIL}>
            Get new guides by email
          </a>
        </div>
      )}
      </div>
    </>
  );
}

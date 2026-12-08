'use client';

import { useState } from 'react';
import type { ArticleMeta, Topic } from '@/content/blog';

/**
 * Topic chips (with how many guides each has) and the article cards. Without
 * JavaScript every article shows; with it the chips narrow the list.
 * Planned articles only appear while developing, as cards marked "Coming soon".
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
      <div className="k-topics" role="group" aria-label="Filter by topic">
        {[null, ...topics].map((t) => (
          <button key={t ?? 'all'} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>
            {t ?? 'All guides'}
            <span className="k-topic-count" aria-hidden>
              {count(t)}
            </span>
          </button>
        ))}
      </div>
      <p className="k-sr" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'guide' : 'guides'}
        {topic ? ` about ${topic}` : ''}
      </p>

      {shown.length > 0 ? (
        <ul className="k-posts">
          {shown.map((a) => {
            const soon = a.status === 'planned';
            const body = (
              <>
                <span className="k-post-img">
                  {a.cover ? <img src={a.cover} alt="" width={1200} height={675} loading="lazy" decoding="async" /> : null}
                  {soon ? <span className="k-post-flag">Coming soon</span> : null}
                </span>
                <span className="k-post-body">
                  <span className="k-post-topic">{a.topic}</span>
                  <strong className="k-post-title">{a.title}</strong>
                  <span className="k-post-text">{a.description}</span>
                  <span className="k-post-meta">
                    {a.readMinutes} min read
                    {/* Live articles have been checked by an accountant (content/blog.ts); drafts have not. */}
                    {a.status !== 'live' ? null : (
                      <>
                        {' '}
                        · <span className="k-post-checked">Checked by an accountant</span>
                      </>
                    )}
                  </span>
                </span>
              </>
            );
            return (
              <li key={a.slug}>
                {soon ? (
                  <div className="k-post" data-soon>
                    {body}
                  </div>
                ) : (
                  <a className="k-post" href={`/blog/${a.slug}`}>
                    {body}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="k-posts-empty">
          <p>
            <strong>No guides on {topic} yet.</strong> New guides are on the way. Get them by email as soon as they are
            published.
          </p>
          <a className="k-btn k-btn-ghost k-btn-sm" href="#newsletter">
            Get new guides by email
          </a>
        </div>
      )}
    </>
  );
}

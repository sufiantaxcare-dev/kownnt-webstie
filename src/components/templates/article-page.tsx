/*
 * Template 7: blog article.
 * "In short", writer and reviewer with dates, reading time, sticky contents,
 * key dates, worked example, an app screen card, FAQ, GOV.UK sources, related.
 */
import { formatDate, site } from '@/content/site';
import type { ArticleMeta } from '@/content/blog';
import type { Article } from '@/content/articles/types';
import { CtaPanel } from '../cta-band';
import { JsonLd } from '../json-ld';
import { Toc } from '../toc';
import { Screen } from '../app-screens';
import { Breadcrumbs, DraftNote, FaqSection, RelatedPages } from '../page-parts';

function shortDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function ArticlePage({ meta, article }: { meta: ArticleMeta; article: Article }): React.JSX.Element {
  const path = `/blog/${meta.slug}`;
  const toc = article.sections.map((s) => ({ id: s.id, label: s.title }));
  const isDraft = meta.status !== 'live' || article.reviewer === null;

  return (
    <div className="k-tpl">
      {isDraft ? <DraftNote checks={article.draftChecks} /> : null}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: meta.title,
          description: meta.description,
          url: `${site.url}${path}`,
          datePublished: meta.published,
          dateModified: meta.updated ?? meta.published,
          author: { '@type': 'Organization', name: article.author.name },
          ...(article.reviewer ? { reviewedBy: { '@type': 'Person', name: article.reviewer.name, jobTitle: article.reviewer.role } } : {}),
          publisher: { '@type': 'Organization', name: site.name, logo: { '@type': 'ImageObject', url: `${site.url}/logo.svg` } },
          inLanguage: 'en-GB',
        }}
      />
      <article className="k-article">
        <div className="k-container">
          <header className="k-article-head">
            <Breadcrumbs trail={[{ name: 'Blog', path: '/blog' }, { name: meta.title, path }]} />
            <p className="k-eyebrow">{meta.topic}</p>
            <h1>{meta.title}</h1>
            <p className="k-article-lede">{meta.description}</p>
            <div className="k-byline">
              <span className="k-byline-avatar" aria-hidden>
                {article.author.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <p>
                  <strong>{article.author.name}</strong> · {article.author.role}
                </p>
                <p className="k-byline-meta">
                  {meta.updated ? (
                    <>
                      Updated <time dateTime={meta.updated}>{formatDate(meta.updated)}</time> ·{' '}
                    </>
                  ) : null}
                  {meta.readMinutes} min read
                </p>
              </div>
              <p className={`k-reviewed${article.reviewer ? '' : ' k-reviewed-pending'}`}>
                {article.reviewer ? (
                  <>
                    <span aria-hidden>✓</span> Checked by {article.reviewer.name}, {article.reviewer.role}, on{' '}
                    <time dateTime={article.reviewer.date}>{formatDate(article.reviewer.date)}</time>
                  </>
                ) : (
                  'Awaiting check by a qualified accountant'
                )}
              </p>
            </div>
          </header>

          {meta.cover ? (
            <figure className="k-article-cover">
              <img src={meta.cover} alt={meta.coverAlt ?? ''} width={1200} height={675} decoding="async" fetchPriority="high" />
            </figure>
          ) : null}

          <div className="k-article-top">
            <div className="k-legal-summary k-inshort">
              <h2>In short</h2>
              <ul>
                {article.inShort.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            {article.keyDates ? (
              <aside className="k-keydates" aria-labelledby="keydates-title">
                <h2 id="keydates-title">{article.keyDates.title}</h2>
                <ol>
                  {article.keyDates.items.map((d) => (
                    <li key={d.date}>
                      <time dateTime={d.date}>{shortDate(d.date)}</time>
                      <span>{d.label}</span>
                    </li>
                  ))}
                </ol>
              </aside>
            ) : null}
          </div>

          <div className="k-legal-grid k-article-grid">
            <Toc items={toc} />
            <div className="k-prose">
              {article.sections.map((s) => (
                <div key={s.id} className="k-article-block">
                  <section id={s.id} aria-labelledby={`${s.id}-h`}>
                    <h2 id={`${s.id}-h`}>
                      <a className="k-anchor" href={`#${s.id}`}>
                        {s.title}
                      </a>
                    </h2>
                    {s.body}
                  </section>
                  {article.example?.after === s.id ? (
                    <aside className="k-example" aria-label={article.example.title}>
                      <p className="k-example-tag">{article.example.title}</p>
                      {article.example.body}
                    </aside>
                  ) : null}
                  {article.appCard?.after === s.id ? (
                    <aside className="k-appcard" aria-label={article.appCard.title}>
                      <div>
                        <p className="k-appcard-title">{article.appCard.title}</p>
                        <p>{article.appCard.body}</p>
                        <a className="k-btn k-btn-primary k-btn-sm" href={site.getStartedUrl}>
                          Try kownt.ai free <span aria-hidden>→</span>
                        </a>
                      </div>
                      <div className="k-card-shot">
                        <Screen shot={article.appCard.shot} sizes="(max-width: 700px) 90vw, 320px" />
                      </div>
                    </aside>
                  ) : null}
                </div>
              ))}

              <section className="k-article-sources" aria-labelledby="sources-h">
                <h2 id="sources-h">Sources</h2>
                <ul>
                  {article.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} rel="noopener" target="_blank">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="k-article-disclaimer">
                  General information for the UK, not personal advice. Tax rules change: check GOV.UK or speak to an
                  accountant about your own situation.
                </p>
              </section>
            </div>
          </div>
        </div>
      </article>

      <FaqSection faq={article.faq} />
      <RelatedPages hrefs={article.related} title="Read next" />
      <CtaPanel />
    </div>
  );
}

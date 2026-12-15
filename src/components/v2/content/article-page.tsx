/*
 * Blog article on the new design. Same props as components/templates/article-page.tsx:
 * "In short", writer and reviewer with dates, reading time, sticky contents, key dates,
 * worked example, an app screen card, FAQ, GOV.UK sources, related.
 * Text column kept to about 70 characters a line for comfortable reading.
 */
import { formatDate, site } from '@/content/site';
import type { ArticleMeta } from '@/content/blog';
import type { Article } from '@/content/articles/types';
import { JsonLd } from '@/components/json-ld';
import { Toc } from '@/components/v2/page/toc';
import { CopyLink } from './copy-link';
import { linkable } from '@/content/pages';
import { Breadcrumbs, CloseBand, DraftNote, FaqSection, Ico, RelatedPages, ScreenImg } from '@/components/v2/page/parts';

function shortDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function ArticlePage({ meta, article }: { meta: ArticleMeta; article: Article }): React.JSX.Element {
  const path = `/blog/${meta.slug}`;
  const toc = article.sections.map((s) => ({ id: s.id, label: s.title }));
  const isDraft = meta.status !== 'live' || article.reviewer === null;

  return (
    <>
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
      <div className="readline" data-readline="" data-minutes={meta.readMinutes} aria-hidden="true">
        <i />
        <span data-readleft="">{meta.readMinutes} min read</span>
      </div>
      <article className="ct-article">
        <header className="pg-hero ct-article-hero" data-side="false">
          <div className="wrap">
            <div className="ct-article-head">
              <Breadcrumbs trail={[{ name: 'Blog', path: '/blog' }, { name: meta.title, path }]} />
              <p className="eyebrow">{meta.topic}</p>
              <h1 id="page-title" className="ct-article-title">
                {meta.title}
              </h1>
              <p className="lead">{meta.description}</p>
              <div className="ct-byline">
                <span className="ct-avatar" aria-hidden="true">
                  {article.author.name.charAt(0).toUpperCase()}
                </span>
                <div className="ct-byline-who">
                  <p>
                    <strong>{article.author.name}</strong> · {article.author.role}
                  </p>
                  <p className="ct-byline-meta">
                    {meta.updated ? (
                      <>
                        Updated <time dateTime={meta.updated}>{formatDate(meta.updated)}</time> ·{' '}
                      </>
                    ) : null}
                    {meta.readMinutes} min read
                  </p>
                </div>
                <CopyLink />
                <p className="ct-reviewed" data-pending={article.reviewer ? undefined : 'true'}>
                  {article.reviewer ? (
                    <>
                      <Ico id="i-check" /> Checked by {article.reviewer.name}, {article.reviewer.role}, on{' '}
                      <time dateTime={article.reviewer.date}>{formatDate(article.reviewer.date)}</time>
                    </>
                  ) : (
                    <>
                      <Ico id="i-history" /> Awaiting check by a qualified accountant
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="wrap">
          {meta.cover ? (
            <figure className="ct-cover" data-wipe="" data-clip="">
              <img src={meta.cover} alt={meta.coverAlt ?? ''} width={1200} height={675} decoding="async" fetchPriority="high" />
            </figure>
          ) : null}

          <div className="ct-article-top" data-keydates={article.keyDates ? 'true' : 'false'}>
            <div className="ct-inshort">
              <h2>In short</h2>
              <ul>
                {article.inShort.map((s) => (
                  <li key={s}>
                    <Ico id="i-check" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            {article.keyDates ? (
              <aside className="ct-keydates" aria-labelledby="keydates-title">
                <h2 id="keydates-title">{article.keyDates.title}</h2>
                <ol>
                  {article.keyDates.items.map((d) => (
                    <li key={d.date}>
                      <time dateTime={d.date} className="num">
                        {shortDate(d.date)}
                      </time>
                      <span>{d.label}</span>
                    </li>
                  ))}
                </ol>
              </aside>
            ) : null}
          </div>

          <div className="pg-legal-grid ct-article-grid">
            <Toc items={toc} />
            <div className="prose ct-prose" data-read="">
              {article.sections.map((s) => (
                <div key={s.id} className="ct-block">
                  <section id={s.id} aria-labelledby={`${s.id}-h`}>
                    <h2 id={`${s.id}-h`}>
                      <a className="anchor" href={`#${s.id}`}>
                        {s.title}
                      </a>
                    </h2>
                    {s.body}
                  </section>
                  {article.example?.after === s.id ? (
                    <aside className="ct-example" aria-label={article.example.title}>
                      <p className="ct-example-tag">{article.example.title}</p>
                      {article.example.body}
                    </aside>
                  ) : null}
                  {linkable((article.tools ?? []).filter((t) => t.after === s.id).map((t) => t.href)).map((tool) => (
                    <aside key={tool.href} className="r4-try" aria-label={`Try the tool: ${tool.label}`}>
                      {tool.image ? <img src={tool.image} alt="" width={160} height={160} loading="lazy" decoding="async" /> : null}
                      <div className="r4-try-copy">
                        <p className="r4-try-tag">Try the tool</p>
                        <p className="r4-try-title">{tool.label}</p>
                        {tool.blurb ? <p>{tool.blurb}</p> : null}
                      </div>
                      <a className="btn btn-primary btn-sm" href={tool.href}>
                        Open it <Ico id="i-arrow" />
                      </a>
                    </aside>
                  ))}
                  {article.appCard?.after === s.id ? (
                    <aside className="ct-appcard" aria-label={article.appCard.title}>
                      <div className="ct-appcard-copy">
                        <p className="ct-appcard-title">{article.appCard.title}</p>
                        <p>{article.appCard.body}</p>
                        <a className="btn btn-light btn-sm" href={site.getStartedUrl}>
                          Try kownt.ai free <Ico id="i-arrow" />
                        </a>
                      </div>
                      <div className="ct-appcard-shot">
                        <ScreenImg shot={article.appCard.shot} sizes="(max-width: 700px) 90vw, 320px" />
                      </div>
                    </aside>
                  ) : null}
                </div>
              ))}

              <section className="ct-sources" aria-labelledby="sources-h">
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
                <p className="ct-disclaimer">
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
      <CloseBand />
    </>
  );
}

/*
 * Template 6: blog home. A featured article, topic buttons, article cards.
 */
import type { Metadata } from 'next';
import { TOPICS, plannedArticles, visibleArticles } from '@/content/blog';
import { formatDate } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { BlogList } from '@/components/blog-list';
import { CtaPanel } from '@/components/cta-band';
import { Breadcrumbs, DraftNote } from '@/components/page-parts';

export const metadata: Metadata = pageMetadata({
  title: 'Blog: UK tax and bookkeeping, in plain English',
  description:
    'Plain-English guides to Self Assessment, Making Tax Digital, VAT, limited companies and letting property, checked by qualified accountants.',
  path: '/blog',
  draft: true,
});

export default function BlogPage(): React.JSX.Element {
  const articles = visibleArticles();
  const featured = articles.find((a) => a.featured) ?? articles[0];

  return (
    <div className="k-tpl">
      <DraftNote checks={['Publish once the first articles have been checked by an accountant.']} />
      <section className="k-hero k-tpl-blog" aria-labelledby="page-title">
        <div className="k-glow k-glow-hero" aria-hidden />
        <div className="k-container">
          <Breadcrumbs trail={[{ name: 'Blog', path: '/blog' }]} />
          <div className="k-blog-head">
            <div>
              <p className="k-eyebrow">The kownt.ai blog</p>
              <h1 id="page-title" className="k-tpl-h1">
                UK tax and bookkeeping, <span className="k-grad">in plain English.</span>
              </h1>
              <p className="k-hero-lede k-tpl-lede">
                Short guides for sole traders, landlords and company directors. Every article is checked by a qualified
                accountant at Tax Care Accountants and links to GOV.UK.
              </p>
            </div>
            {featured ? (
              <a className="k-featured" href={`/blog/${featured.slug}`}>
                <span className="k-featured-img">
                  {featured.cover ? (
                    <img src={featured.cover} alt={featured.coverAlt ?? ''} width={1200} height={675} decoding="async" fetchPriority="high" />
                  ) : null}
                  <span className="k-featured-flag">Featured guide</span>
                </span>
                <span className="k-featured-body">
                  <span className="k-post-topic">{featured.topic}</span>
                  <strong className="k-featured-title">{featured.title}</strong>
                  <span className="k-featured-text">{featured.description}</span>
                  <span className="k-post-meta">
                    {featured.updated ? <>Updated {formatDate(featured.updated)} · </> : null}
                    {featured.readMinutes} min read
                  </span>
                </span>
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <section className="k-section k-blog-list" aria-labelledby="all-title">
        <div className="k-container">
          <div className="k-blog-list-head">
            <h2 id="all-title">Latest guides</h2>
            <p>Checked by qualified accountants, with links to the rules on GOV.UK.</p>
          </div>
          <BlogList topics={TOPICS} articles={articles} planned={plannedArticles()} featured={featured?.slug} />
        </div>
      </section>

      <CtaPanel />
    </div>
  );
}

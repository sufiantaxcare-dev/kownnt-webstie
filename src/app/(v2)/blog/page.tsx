/*
 * Template 6: blog home. A featured article, topic buttons, article cards.
 */
import type { Metadata } from 'next';
import { TOPICS, plannedArticles, visibleArticles } from '@/content/blog';
import { formatDate } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { BlogList } from '@/components/v2/content/blog-list';
import { CloseBand, DraftNote, Ico, PageHero, Section } from '@/components/v2/page/parts';

export const metadata: Metadata = pageMetadata({
  title: 'Blog: UK tax and bookkeeping, in plain English',
  description:
    'Plain-English guides to Self Assessment, Making Tax Digital, VAT, limited companies and letting property, checked by qualified accountants.',
  path: '/blog',
  draft: true,
});

/** Background photos for the heading (decoration only), from the guides' own covers. */
const HERO_PHOTOS = ['/images/blog/keeping-records.webp', '/images/blog/sole-trader-expenses.webp', '/images/blog/self-assessment-deadline.webp'];

export default function BlogPage(): React.JSX.Element {
  const articles = visibleArticles();
  const featured = articles.find((a) => a.featured) ?? articles[0];

  return (
    <>
      <DraftNote checks={['Publish once the first articles have been checked by an accountant.']} />
      <PageHero
        trail={[{ name: 'Blog', path: '/blog' }]}
        eyebrow="The kownt.ai blog"
        title="UK tax and bookkeeping,"
        highlight="in plain English."
        lede={
          <p>
            Short guides for sole traders, landlords and company directors. Every article is checked by a qualified
            accountant at Tax Care Accountants and links to GOV.UK.
          </p>
        }
        actions={null}
        motif={['paper', 'columns']}
        art={
          <div className="r4-blog-art" aria-hidden="true">
            {HERO_PHOTOS.map((src, i) => (
              <img key={src} src={src} alt="" width={1200} height={675} decoding="async" fetchPriority={i === 0 ? 'high' : undefined} style={{ '--i': i } as React.CSSProperties} />
            ))}
          </div>
        }
      />

      <Section labelledBy="all-title" tone="mist" className="ct-blog-list">
        {featured ? (
          <a className="r4-feature" href={`/blog/${featured.slug}`} data-rv="" data-glow="">
            <span className="r4-feature-img" data-wipe="" data-clip="">
              {featured.cover ? <img src={featured.cover} alt={featured.coverAlt ?? ''} width={1200} height={675} decoding="async" /> : null}
              <span className="ct-featured-flag">Featured guide</span>
            </span>
            <span className="r4-feature-body">
              <span className="ct-post-topic">{featured.topic}</span>
              <strong className="r4-feature-title">{featured.title}</strong>
              <span className="ct-featured-text">{featured.description}</span>
              <span className="ct-post-meta">
                {featured.updated ? <>Updated {formatDate(featured.updated)} · </> : null}
                {featured.readMinutes} min read
              </span>
              <span className="link blue">
                Read the guide <Ico id="i-arrow" />
              </span>
            </span>
          </a>
        ) : null}
        <div className="ct-list-head" data-rv="">
          <h2 className="h1" id="all-title">
            Latest guides
          </h2>
          <p className="lead">Checked by qualified accountants, with links to the rules on GOV.UK.</p>
        </div>
        <BlogList topics={TOPICS} articles={articles} planned={plannedArticles()} featured={featured?.slug} />
      </Section>

      <CloseBand />
    </>
  );
}

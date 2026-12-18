import { linkable } from './pages';
import { visibleArticles } from './blog';

/*
 * The featured card on the right of each top-menu panel (18 Dec 2026, layout like the getbasis.ai menu).
 * Only pages that can be linked right now are used; a group with nothing to feature has no card.
 * Kept apart from pages.ts because blog.ts already imports from pages.ts.
 */

export type NavFeature = { eyebrow: string; title: string; href: string; image: string; cta: string };

export function navFeatures(): Record<string, NavFeature> {
  const out: Record<string, NavFeature> = {};

  if (linkable(['/product']).length) {
    out.Product = { eyebrow: 'Product tour', title: 'Everything kownt.ai does, on one page', href: '/product', image: '/images/pages/cta-owner.webp', cta: 'See the tour' };
  }

  if (linkable(['/accountants']).length) {
    out.Solutions = { eyebrow: 'For accountants', title: 'Every client’s books in one place, with 25% off', href: '/accountants', image: '/images/who-accountant.webp', cta: 'Read more' };
  }

  // The newest article with a cover photo; until one is published, the VAT deadline checker.
  const latest = visibleArticles()
    .filter((a) => a.cover)
    .sort((a, b) => (b.published ?? '').localeCompare(a.published ?? ''))[0];
  if (latest) {
    out.Resources = { eyebrow: 'Latest from the blog', title: latest.title, href: `/blog/${latest.slug}`, image: latest.cover!, cta: 'Read more' };
  } else if (linkable(['/resources']).length) {
    out.Resources = { eyebrow: 'Free tool', title: 'When is my VAT return due? See your next 12 months', href: '/resources#vat-deadlines', image: '/images/blog/self-assessment-deadline.webp', cta: 'Check your dates' };
  }

  return out;
}

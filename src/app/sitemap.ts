import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { PAGES } from '@/content/pages';
import { ARTICLES } from '@/content/blog';

export const dynamic = 'force-static';

/** Live pages only: drafts and planned pages stay out until they are approved (content/pages.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = PAGES.filter((p) => p.status === 'live' && p.href.startsWith('/') && !p.href.includes('#')).map((p) => ({
    url: p.href === '/' ? site.url : `${site.url}${p.href}`,
    lastModified: p.updated,
    changeFrequency: (p.group === 'legal' ? 'yearly' : 'monthly') as 'yearly' | 'monthly',
    priority: p.href === '/' ? 1 : p.group === 'legal' ? 0.4 : 0.7,
  }));
  const articles = ARTICLES.filter((a) => a.status === 'live').map((a) => ({
    url: `${site.url}/blog/${a.slug}`,
    lastModified: a.updated ?? a.published,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));
  return [...pages, ...articles];
}

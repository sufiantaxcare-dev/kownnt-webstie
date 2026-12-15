import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { articleMeta } from '@/content/blog';
import { ARTICLE_TEXT } from '@/content/articles';
import { pageMetadata } from '@/lib/seo';
import { ArticlePage } from '@/components/v2/content/article-page';

type Props = { params: Promise<{ slug: string }> };

/** Static export: every article with written text is built at build time; any other address is a 404. */
export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return Object.keys(ARTICLE_TEXT).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const meta = articleMeta(slug);
  const text = ARTICLE_TEXT[slug];
  if (!meta || !text) return {};
  return {
    ...pageMetadata({
      title: meta.title,
      description: meta.description,
      path: `/blog/${slug}`,
      draft: meta.status !== 'live' || text.reviewer === null,
    }),
  };
}

export default async function BlogArticle({ params }: Props): Promise<React.JSX.Element> {
  const { slug } = await params;
  const meta = articleMeta(slug);
  const text = ARTICLE_TEXT[slug];
  if (!meta || !text) notFound();
  return <ArticlePage meta={meta} article={text} />;
}

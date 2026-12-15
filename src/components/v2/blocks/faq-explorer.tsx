/*
 * FaqExplorer (docs/PAGES_REDESIGN_PLAN_V2.md, Phase 1, group C): the home page's FAQ. A sticky tools column
 * (search with highlight and count, topic chips, a help card) beside numbered questions that arrive in turn,
 * open one at a time, move with the arrow, Home and End keys, and each carry a related link.
 * Questions are in the HTML (server-rendered) and go out as FAQ structured data.
 * Styles: v2.css (.faq, .fq, .ftools) and blocks-c.css (.bk-faq). Tests: tests/site/blocks-c.test.mjs.
 */
import { JsonLd } from '@/components/json-ld';
import { faqJsonLd } from '@/lib/seo';
import { site } from '@/content/site';
import { CFaqExplorer, type FaqExplorerItem, type FaqExplorerTopic } from './c-faq-explorer';

export type { FaqExplorerItem, FaqExplorerTopic };

export function FaqExplorer({
  id,
  items,
  topics,
  title = 'Questions, answered.',
  eyebrow = 'FAQ',
  help = { title: 'Still have a question?', body: 'Our team of accountants is happy to help.', href: `mailto:${site.email}`, label: 'Talk to our team' },
  tone,
  jsonLd = true,
}: {
  id: string;
  /** Plain-text answers, so they can be searched and sent as structured data. */
  items: ReadonlyArray<FaqExplorerItem>;
  /** Topic chips, in order. "All" is added in front. Leave out for no chips. */
  topics?: ReadonlyArray<FaqExplorerTopic>;
  title?: React.ReactNode;
  eyebrow?: string;
  /** The help card under the tools. Pass `null` for none. */
  help?: { title: string; body: string; href: string; label: string } | null;
  tone?: 'mist';
  /** Set false when the page already sends a FAQPage for these questions. */
  jsonLd?: boolean;
}): React.JSX.Element {
  return (
    <section id={id} className={`sec faq bk-faq${tone === 'mist' ? ' sec-mist' : ''}`} aria-labelledby={`${id}-title`}>
      {jsonLd ? <JsonLd data={faqJsonLd(items.map((f) => ({ q: f.q, a: f.a })))} /> : null}
      <CFaqExplorer id={id} items={items} topics={topics ?? []} eyebrow={eyebrow} title={title} help={help} />
    </section>
  );
}

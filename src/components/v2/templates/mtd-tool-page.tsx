/*
 * The Making Tax Digital checker page, rebuilt (docs/PAGES_REDESIGN_PLAN_V2.md §5, "MTD checker").
 * The tool sits in the hero, above the fold: the inputs on the left and the answer with its timeline on the
 * right (on wide screens). Then "What to do next" cards, how it works, "an estimate, not advice", related,
 * FAQ, close. Uses the shared checker from components/v2/content as it is. Styles: redo-3.css (r3-*).
 */
import { linkable } from '@/content/pages';
import { articleMeta, visibleArticles } from '@/content/blog';
import type { Crumb } from '@/lib/seo';
import type { MotifName } from '@/components/v2/page/motifs';
import { FaqExplorer, type FaqExplorerItem } from '../blocks/faq-explorer';
import { CloseBand, DraftNote, Ico, PageHero, RelatedPages, Section, SectionHead, Steps, delay } from '../page/parts';

export type NextCard = { icon: string; title: string; body: string; link: { label: string; hrefs: string[] } };

export type MtdToolPageProps = {
  draftChecks?: string[];
  trail: Crumb[];
  eyebrow: string;
  title: string;
  lede: React.ReactNode;
  tool: React.ReactNode;
  basis: { taxYear: string; rules: React.ReactNode; reviewed: string | null };
  how: { title: string; items: Array<{ title: string; body: string }> };
  next: NextCard[];
  related: string[];
  faq: ReadonlyArray<FaqExplorerItem>;
  motif?: MotifName[];
};

/** The first link that can be shown: an outside address, or a page of ours that is live. */
function firstHref(hrefs: string[]): string | null {
  for (const h of hrefs) {
    if (/^https?:/.test(h)) return h;
    if (h.startsWith('/blog/')) {
      const a = articleMeta(h.slice('/blog/'.length));
      if (a && visibleArticles().includes(a)) return h;
    } else if (linkable([h]).length > 0) return h;
  }
  return null;
}

export function MtdToolPage(p: MtdToolPageProps): React.JSX.Element {
  return (
    <>
      {p.draftChecks ? <DraftNote checks={p.draftChecks} /> : null}
      <div className="ct-tool-hero r3-tool-hero">
        <PageHero
          trail={p.trail}
          eyebrow={p.eyebrow}
          title={p.title}
          lede={p.lede}
          actions={null}
          motif={p.motif}
          note={
            <ul className="ticks">
              <li>
                <Ico id="i-check" />
                Free
              </li>
              <li>
                <Ico id="i-check" />
                No sign-up
              </li>
              <li>
                <Ico id="i-check" />
                Answer straight away
              </li>
            </ul>
          }
          art={p.tool}
        />
      </div>

      <Section id="next" labelledBy="next-title" tone="mist">
        <SectionHead id="next-title" eyebrow="Got your answer?" title="What to do next." center />
        <ul className="r3-next">
          {p.next.map((c, i) => {
            const href = firstHref(c.link.hrefs);
            const out = href ? /^https?:/.test(href) : false;
            return (
              <li key={c.title} className="pg-card" data-rv="" data-glow="" style={delay(i)}>
                <span className="r3-next-n num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="pg-card-ico">
                  <Ico id={c.icon} />
                </span>
                <h3 className="h2">{c.title}</h3>
                <p>{c.body}</p>
                {href ? (
                  <a className="link blue" href={href} {...(out ? { rel: 'noopener', target: '_blank' } : {})}>
                    {c.link.label} <Ico id="i-arrow" />
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>

      <Section labelledBy="how-title" motif={['calendar']}>
        <SectionHead id="how-title" eyebrow="How it works" title={p.how.title} center />
        <Steps steps={p.how.items} />
      </Section>

      <Section labelledBy="basis-title" className="tight">
        <div className="ct-basis pg-panel" data-rv="">
          <div className="ct-basis-copy">
            <p className="eyebrow">
              <Ico id="i-shield" /> Before you rely on it
            </p>
            <h2 className="h2" id="basis-title">
              An estimate, not advice
            </h2>
            <p>{p.basis.rules}</p>
          </div>
          <dl className="ct-basis-meta">
            <div>
              <dt>Rules used</dt>
              <dd>{p.basis.taxYear}</dd>
            </div>
            <div>
              <dt>Checked by</dt>
              <dd>{p.basis.reviewed ?? 'Awaiting review by a qualified accountant'}</dd>
            </div>
          </dl>
        </div>
      </Section>

      <RelatedPages hrefs={p.related} title="Read next" />
      <FaqExplorer id="faq" items={p.faq} tone="mist" />
      <CloseBand />
    </>
  );
}

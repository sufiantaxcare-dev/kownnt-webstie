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

/** "Before you rely on it": a short intro, how the figure is worked out, what it leaves out and where the rates come from. */
export type ToolBasis = {
  taxYear: string;
  rules: React.ReactNode;
  reviewed: string | null;
  steps?: React.ReactNode[];
  excludes?: string[];
  sources?: ReadonlyArray<{ label: string; url: string }>;
};

export type MtdToolPageProps = {
  draftChecks?: string[];
  trail: Crumb[];
  eyebrow: string;
  title: string;
  lede: React.ReactNode;
  tool: React.ReactNode;
  basis: ToolBasis;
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
        <BasisBlock basis={p.basis} />
      </Section>

      <RelatedPages hrefs={p.related} title="Read next" />
      <FaqExplorer id="faq" items={p.faq} tone="mist" />
      <CloseBand />
    </>
  );
}

// the site a source comes from, e.g. "gov.uk" (shown in capitals), and its title without the "GOV.UK:" prefix
const host = (url: string): string => new URL(url).hostname.replace(/^www\./, '');
const title = (label: string): string => label.replace(/^[^:]{2,20}:\s*/, '');

function BasisBlock({ basis }: { basis: ToolBasis }): React.JSX.Element {
  const done = !!basis.reviewed;
  return (
    <div className="ct-basis pg-panel" data-rv="">
      <div className="ct-basis-copy">
        <p className="eyebrow">
          <Ico id="i-shield" /> Before you rely on it
        </p>
        <h2 className="h2" id="basis-title">
          An estimate, not advice
        </h2>
        <p className="ct-basis-intro">{basis.rules}</p>

        {basis.steps?.length ? (
          <div className="ct-basis-part">
            <h3 className="ct-basis-h">How the figure is worked out</h3>
            <ol className="ct-basis-steps">
              {basis.steps.map((step, i) => (
                <li key={i} data-rv="" style={delay(i + 1)}>
                  <span className="ct-step-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="ct-step-t">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {basis.excludes?.length ? (
          <div className="ct-basis-part">
            <h3 className="ct-basis-h">Not included</h3>
            <ul className="ct-basis-out">
              {basis.excludes.map((x) => (
                <li key={x}>
                  <Ico id="i-close" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {basis.sources?.length ? (
          <div className="ct-basis-part">
            <h3 className="ct-basis-h">Where the rates come from</h3>
            <ul className="ct-basis-srcs">
              {basis.sources.map((s) => (
                <li key={s.url}>
                  <a className="ct-basis-src" href={s.url} rel="noopener" target="_blank">
                    <span className="ct-src-host">{host(s.url)}</span>
                    <span className="ct-src-label">{title(s.label)}</span>
                    <Ico id="i-arrow" className="ico ct-src-go" />
                    <span className="tx-sr"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <dl className="ct-basis-meta">
        <div className="ct-basis-card">
          <dt>
            <Ico id="i-history" /> Rules used
          </dt>
          <dd>{basis.taxYear}</dd>
        </div>
        <div className="ct-basis-card">
          <dt>
            <Ico id="i-check" /> Checked by
          </dt>
          <dd>
            <span className="ct-basis-status" data-state={done ? 'done' : 'pending'}>
              <span className="ct-dot" aria-hidden="true"></span>
              {done ? 'Reviewed' : 'Awaiting review by a qualified accountant'}
            </span>
            {done ? <span className="ct-basis-who">{basis.reviewed}</span> : null}
          </dd>
        </div>
        <p className="ct-basis-note">Tax depends on your whole situation. For a figure you can rely on, ask an accountant.</p>
      </dl>
    </div>
  );
}

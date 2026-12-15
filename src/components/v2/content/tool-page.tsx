/*
 * Free tool page on the new design (MTD checker, later the tax and VAT calculators).
 * Same props as components/templates/tool-page.tsx. The tool sits at the top and answers
 * straight away - no email asked for. Then how it works, "an estimate, not advice", related, FAQ.
 */
import type { Crumb } from '@/lib/seo';
import type { MotifName } from '@/components/v2/page/motifs';
import { CloseBand, DraftNote, FaqSection, Ico, PageHero, RelatedPages, Section, SectionHead, Steps } from '@/components/v2/page/parts';

export type ToolPageProps = {
  draftChecks?: string[];
  trail: Crumb[];
  eyebrow: string;
  title: string;
  lede: React.ReactNode;
  /** The client-side tool itself. */
  tool: React.ReactNode;
  /** E.g. "2026 to 2027", and where the figures come from. */
  basis: { taxYear: string; rules: React.ReactNode; reviewed: string | null };
  how: { title: string; items: Array<{ title: string; body: string }> };
  related: string[];
  faq: Array<{ q: string; a: string }>;
  /** Background drawings behind the heading (docs/PAGES_DESIGN_PLAN.md). */
  motif?: MotifName[];
};

export function ToolPage(p: ToolPageProps): React.JSX.Element {
  return (
    <>
      {p.draftChecks ? <DraftNote checks={p.draftChecks} /> : null}
      <div className="ct-tool-hero">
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

      <Section labelledBy="how-title" tone="mist">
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
      <FaqSection faq={p.faq} />
      <CloseBand />
    </>
  );
}

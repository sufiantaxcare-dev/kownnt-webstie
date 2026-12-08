/*
 * Template 5: free tool page (MTD checker, tax calculator, VAT calculator, invoice template).
 * The tool sits at the top and answers straight away - no email asked for.
 * Then how it works, "an estimate, not advice", which tax year it uses, related guides, FAQ.
 */
import type { Crumb } from '@/lib/seo';
import { CtaPanel } from '../cta-band';
import { Breadcrumbs, DraftNote, FaqSection, RelatedPages, SectionHead, Steps, type Faq } from '../page-parts';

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
  faq: Faq[];
};

export function ToolPage(p: ToolPageProps): React.JSX.Element {
  return (
    <div className="k-tpl">
      {p.draftChecks ? <DraftNote checks={p.draftChecks} /> : null}
      <section className="k-hero k-tpl-tool" aria-labelledby="page-title">
        <div className="k-glow k-glow-hero" aria-hidden />
        <div className="k-container">
          <Breadcrumbs trail={p.trail} />
          <div className="k-row k-tool-grid">
            <div>
              <p className="k-eyebrow">{p.eyebrow}</p>
              <h1 id="page-title" className="k-tpl-h1">
                {p.title}
              </h1>
              <div className="k-hero-lede k-tpl-lede">{p.lede}</div>
              <ul className="k-tool-promise">
                <li>Free</li>
                <li>No sign-up</li>
                <li>Answer straight away</li>
              </ul>
            </div>
            <div>{p.tool}</div>
          </div>
        </div>
      </section>

      <section className="k-section k-section-sunken" aria-labelledby="how-title">
        <div className="k-container">
          <SectionHead id="how-title" eyebrow="How it works" title={p.how.title} center />
          <Steps steps={p.how.items} />
        </div>
      </section>

      <section className="k-section" aria-labelledby="basis-title">
        <div className="k-container k-basis">
          <div className="k-callout k-basis-card" data-reveal>
            <h2 id="basis-title">An estimate, not advice</h2>
            <p>{p.basis.rules}</p>
            <dl className="k-basis-meta">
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
        </div>
      </section>

      <RelatedPages hrefs={p.related} title="Read next" />
      <FaqSection faq={p.faq} />
      <CtaPanel />
    </div>
  );
}
